import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import type { Language } from '@/lib/types';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { VETERINARY_EXPERT_SYSTEM } from '@/lib/agrocare-expert-knowledge';
import { describeOutbreakIntelForPrompt, getOutbreakIntel, type OutbreakIntel } from '@/lib/outbreak-intel';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type AnimalDetection = {
  status: 'used' | 'not_configured' | 'no_image' | 'unavailable';
  detections: Array<{ label: string; score: number; family?: string; species?: string }>;
};

const ALLOWED_SPECIES = new Set([
  'Inka', 'Ihene', 'Intama', 'Ingurube', 'Inkoko', 'Urukwavu', 'Imbwa', 'Injangwe',
  'Inkongoro', 'Inkoko za dindiri', 'Amafi', 'Irindi tungo',
  'Cattle', 'Goat', 'Sheep', 'Pig', 'Chicken', 'Rabbit', 'Dog', 'Cat', 'Duck', 'Turkey', 'Fish', 'Other animal',
  'Bovin', 'Chèvre', 'Mouton', 'Porc', 'Poulet', 'Lapin', 'Chien', 'Chat', 'Canard', 'Dinde', 'Poisson', 'Autre animal',
]);

/** Animal Detect identifies animals in images. It does not diagnose disease. */
async function detectAnimal(imageBase64: string, imageMimeType: string): Promise<AnimalDetection> {
  if (!imageBase64) return { status: 'no_image', detections: [] };
  const animalDetectKey = process.env.ANIMAL_DETECT_API_KEY;
  if (!animalDetectKey) return { status: 'not_configured', detections: [] };
  try {
    const clean = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const bytes = Buffer.from(clean, 'base64');
    const safeMime = imageMimeType === 'image/png' || imageMimeType === 'image/webp' ? imageMimeType : 'image/jpeg';
    const form = new FormData();
    form.append('image', new Blob([bytes], { type: safeMime }), safeMime === 'image/png' ? 'animal.png' : safeMime === 'image/webp' ? 'animal.webp' : 'animal.jpg');
    form.append('country', 'Rwanda');
    form.append('threshold', '0.2');
    form.append('classify', 'true');
    form.append('metadata', 'true');
    form.append('top_candidate', '2');
    const response = await fetch('https://api.animaldetect.com/v1/detect-urban', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + animalDetectKey },
      body: form,
      signal: AbortSignal.timeout(20000),
      cache: 'no-store',
    });
    if (!response.ok) return { status: 'unavailable', detections: [] };
    const payload = await response.json() as { annotations?: unknown };
    return {
      status: 'used',
      detections: Array.isArray(payload.annotations)
        ? payload.annotations.slice(0, 5).map((item: any) => ({
            label: String(item?.label || 'Animal detected').slice(0, 100),
            score: Math.max(0, Math.min(1, Number(item?.score) || 0)),
            family: typeof item?.taxonomy?.family === 'string' ? item.taxonomy.family : undefined,
            species: typeof item?.taxonomy?.species === 'string' ? item.taxonomy.species : undefined,
          }))
        : [],
    };
  } catch {
    return { status: 'unavailable', detections: [] };
  }
}

async function loadOutbreakIntel(): Promise<OutbreakIntel> {
  try {
    return await getOutbreakIntel();
  } catch {
    return {
      status: 'unavailable',
      fetchedAt: new Date().toISOString(),
      newestPublishedAt: null,
      windowDays: 0,
      events: [],
      note: 'Outbreak lookup failed and was excluded from this assessment.',
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
    }
    if (sessionUser.role === 'farmer') {
      return NextResponse.json({ error: 'This veterinary assessment is available to livestock keepers and approved Veterinarians.' }, { status: 403, headers: NO_STORE });
    }
    if (sessionUser.role === 'agronome' && !(await requireAgroVetProfessional('veterinarian'))) {
      return NextResponse.json({ error: 'This veterinary assessment API is restricted to approved Veterinarians.' }, { status: 403, headers: NO_STORE });
    }
    if (!process.env.OPENAI_API_KEY) {
      console.error('Animal assessment unavailable: OPENAI_API_KEY is not configured.');
      return NextResponse.json({ error: 'AgroCare expert analysis is not available yet. Please try again later.' }, { status: 503, headers: NO_STORE });
    }
    const body = await readJsonBody(req);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400, headers: NO_STORE });

    const species = typeof body.species === 'string' ? body.species.trim().slice(0, 80) : '';
    if (!ALLOWED_SPECIES.has(species)) {
      return NextResponse.json({ error: 'Choose a supported animal type.' }, { status: 400, headers: NO_STORE });
    }
    const age = typeof body.age === 'string' ? body.age.slice(0, 80) : 'Not provided';
    const duration = typeof body.duration === 'string' ? body.duration.slice(0, 100) : 'Not provided';
    const district = typeof body.district === 'string' ? body.district.slice(0, 80) : 'Rwanda';
    const symptoms = Array.isArray(body.symptoms) ? body.symptoms.filter((s: unknown) => typeof s === 'string').slice(0, 20) : [];
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg';

    if (imageBase64 && !['image/jpeg', 'image/png', 'image/webp'].includes(imageMimeType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 415, headers: NO_STORE });
    }
    const cleanImageBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    if (imageBase64 && !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanImageBase64)) {
      return NextResponse.json({ error: 'Invalid image data.' }, { status: 400, headers: NO_STORE });
    }
    if (!species || (symptoms.length === 0 && !imageBase64)) {
      return NextResponse.json({ error: 'Select an animal and at least one symptom or photo.' }, { status: 400, headers: NO_STORE });
    }
    if (imageBase64.length > 7_000_000) {
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413, headers: NO_STORE });
    }

    const languageName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';

    // The image detector and the outbreak feed are independent, so they run together.
    const [animalImageDetection, outbreakIntel] = await Promise.all([
      detectAnimal(imageBase64, imageMimeType),
      loadOutbreakIntel(),
    ]);

    const animalDetectionHint = animalImageDetection.detections.length
      ? animalImageDetection.detections.map((item) => `${item.label} (${Math.round(item.score * 100)}% image detector score)`).join('; ')
      : 'No animal detector labels available.';

    const prompt = `${VETERINARY_EXPERT_SYSTEM}

Assess the following animal case and respond strictly in ${languageName}. This is decision support, not a veterinary diagnosis.
Use WOAH and FAO EMPRES-i as authoritative surveillance references when discussing reportable diseases. They provide disease and outbreak information, not individual-animal diagnoses. Do not claim that live WOAH or FAO records were queried by AgroCare.
Animal: ${species}
Age: ${age}
District: ${district}
Duration: ${duration}
Animal labels from Animal Detect (species/animal image detection only; NOT a disease result): ${animalDetectionHint}
${describeOutbreakIntelForPrompt(outbreakIntel)}
Observed symptoms: ${symptoms.length ? symptoms.join('; ') : 'No text symptoms; inspect the photo cautiously'}.

WORK THROUGH THE CASE LIKE A VETERINARIAN BEFORE ANSWERING:
1. Screen first for emergencies and for notifiable, zoonotic or transboundary disease.
2. List every explanation that fits across infectious, parasitic, nutritional, toxic and environmental causes — not just the first match.
3. For each, give the findings that support it and those that argue against it, then rank them.
4. Give only safe supportive actions: clean water, shade and ventilation, separating sick animals, hygiene, preserving samples, recording onset and affected numbers.
5. Do not prescribe medicines, antibiotics, antiparasitics, vaccines, injections, doses, routes, schedules or withdrawal periods. A veterinarian sets those.
6. If signs could indicate a notifiable outbreak or several sudden deaths, advise immediate contact with the Sector or District veterinarian. Avoid panic and unsupported claims.`;

    const parsed = await generateOpenAIJson({
      prompt: prompt + `

SECOND-STAGE VERIFICATION:
Review the animal image detector output and the reported symptoms. State clearly that Animal Detect only identifies animal labels and does not confirm disease, so no two-source diagnosis agreement is possible. Compare your differential against the species and symptoms, and set verificationStatus to partial, conflicting or insufficient. If live outbreak reports were supplied, say whether this species and area plausibly overlap with them; if the lookup was not live, say no current outbreak signal was available rather than implying one exists.
Return the normal animal JSON plus differentials[] where each item is { condition, likelihoodPct, supportingEvidence, contradictingEvidence, recommendedNextCheck } ranked best first with 2 to 4 items, and agreementSummary.`,
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      image: imageBase64 ? { data: cleanImageBase64, mimeType: imageMimeType } : undefined,
    });

    const differentials = Array.isArray(parsed?.differentials)
      ? parsed.differentials
          .filter((item: unknown) => !!item && typeof item === 'object' && !Array.isArray(item))
          .slice(0, 4)
          .map((item: any) => ({
            condition: typeof item.condition === 'string' && item.condition.trim() ? item.condition.trim().slice(0, 160) : 'Unknown condition',
            likelihoodPct: Number.isFinite(Number(item.likelihoodPct)) ? Math.max(0, Math.min(100, Number(item.likelihoodPct))) : 0,
            supportingEvidence: typeof item.supportingEvidence === 'string' ? item.supportingEvidence.slice(0, 500) : '',
            contradictingEvidence: typeof item.contradictingEvidence === 'string' ? item.contradictingEvidence.slice(0, 500) : '',
            recommendedNextCheck: typeof item.recommendedNextCheck === 'string' ? item.recommendedNextCheck.slice(0, 400) : '',
          }))
      : [];

    const assessment = {
      ...parsed,
      confidencePct: Math.max(0, Math.min(100, Number(parsed.confidencePct) || 0)),
      urgency: ['low', 'medium', 'high'].includes(parsed.urgency) ? parsed.urgency : 'medium',
      differentials,
      animalImageDetection,
      outbreakIntel,
      referenceSources: [
        {
          provider: 'WOAH',
          name: 'World Organisation for Animal Health - Disease information',
          url: 'https://www.woah.org/en/what-we-do/animal-health-and-welfare/disease-control/',
          scope: 'Official animal disease and outbreak reference information; not individual-animal diagnosis.',
          status: 'reference_link_only',
        },
        {
          provider: 'FAO EMPRES-i',
          name: 'FAO Emergency Prevention System - Global Animal Disease Information System',
          url: 'https://empres-i.apps.fao.org/',
          scope: 'Animal disease event and outbreak surveillance reference information; not individual-animal diagnosis.',
          status: 'reference_link_only',
        },
      ],
      verificationStatus: ['partial', 'conflicting', 'insufficient'].includes(parsed?.verificationStatus) ? parsed.verificationStatus : 'insufficient',
      agreementSummary: typeof parsed?.agreementSummary === 'string' ? parsed.agreementSummary.slice(0, 1200) : 'Animal image detection does not verify disease; veterinary assessment is required.',
      apiPipeline: {
        sequence: ['animal_species_detection_and_outbreak_feed_in_parallel', 'openai_second_stage_differential', 'agrocare_result'],
        firstStage: { provider: 'Animal Detect', status: animalImageDetection.status, scope: 'animal/species identification only; not disease diagnosis' },
        secondStage: { provider: 'OpenAI', status: 'completed', model: process.env.OPENAI_MODEL || 'gpt-4o', scope: 'clinical symptom and image reasoning; differential assessment, not confirmed diagnosis' },
        referenceStage: {
          providers: ['WOAH', 'FAO EMPRES-i'],
          status: outbreakIntel.status === 'live' ? 'reference_links_plus_live_reports' : 'reference_links_only',
          liveLookupPerformed: outbreakIntel.status === 'live',
          outbreakLookup: {
            status: outbreakIntel.status,
            fetchedAt: outbreakIntel.fetchedAt,
            windowDays: outbreakIntel.windowDays,
            newestPublishedAt: outbreakIntel.newestPublishedAt,
            eventCount: outbreakIntel.events.length,
            note: outbreakIntel.note,
          },
          scope: 'official outbreak and disease surveillance references plus freshness-checked public outbreak reports; WOAH WAHIS and FAO EMPRES-i publish no open machine-readable endpoint, so no official record was queried directly',
        },
        note: 'Animal Detect identifies animal labels only. WOAH and FAO EMPRES-i are surveillance references, not clinical diagnosis APIs. A veterinarian and, where indicated, laboratory tests are required to confirm disease.',
      },
    };
    await query(
      `INSERT INTO animal_cases (user_id, species, age, district, duration, symptoms, assessment)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)`,
      [sessionUser.id, species, age, district, duration, JSON.stringify(symptoms), JSON.stringify(assessment)],
    );
    return NextResponse.json(assessment, { headers: NO_STORE });
  } catch (error) {
    console.error('Animal assessment failed:', error);
    return NextResponse.json({ error: 'Unable to complete the animal assessment. Please try again.' }, { status: 500, headers: NO_STORE });
  }
}
