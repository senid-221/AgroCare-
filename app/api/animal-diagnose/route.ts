import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import type { Language } from '@/lib/types';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { buildAnimalAssessmentPrompt } from '@/lib/ai-prompts';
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
      headers: { Authorization: 'Bearer ' + animalDetectKey, 'User-Agent': 'AgroCare/1.0 (Rwanda livestock health assessment)' },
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
    if (!cleanImageBase64) {
      return NextResponse.json({ error: 'A clear animal photo is required for AI assessment. Select the animal and upload its photo.' }, { status: 400, headers: NO_STORE });
    }
    if (imageBase64 && !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanImageBase64)) {
      return NextResponse.json({ error: 'Invalid image data.' }, { status: 400, headers: NO_STORE });
    }
    if (!species || !imageBase64) {
      return NextResponse.json({ error: 'A clear animal photo is required for AI assessment. Select the animal and upload its photo.' }, { status: 400, headers: NO_STORE });
    }
    if (imageBase64.length > 7_000_000) {
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413, headers: NO_STORE });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageMimeType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 415, headers: NO_STORE });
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

    const prompt = buildAnimalAssessmentPrompt({
      langName: languageName,
      species,
      age,
      district,
      duration,
      animalDetectionHint,
      outbreakPromptBlock: describeOutbreakIntelForPrompt(outbreakIntel),
      symptoms,
    });

    const parsed = await generateOpenAIJson({
      prompt,
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      image: { data: cleanImageBase64, mimeType: imageMimeType },
    });

    const requiredLists = ['possibleCauses', 'immediateActions', 'veterinaryCare', 'prevention', 'warningSigns'];
    const validAssessment = typeof parsed?.possibleDisease === 'string' && parsed.possibleDisease.trim().length > 0
      && typeof parsed?.summary === 'string' && parsed.summary.trim().length > 0
      && ['low', 'medium', 'high'].includes(parsed?.urgency)
      && typeof parsed?.confidencePct === 'number'
      && Number.isFinite(parsed.confidencePct)
      && requiredLists.every((key) => Array.isArray(parsed?.[key]) && parsed[key].every((item: unknown) => typeof item === 'string'));
    if (!validAssessment) {
      console.error('Animal assessment rejected: OpenAI returned an incomplete diagnosis object.');
      return NextResponse.json({ error: 'AI did not return a complete animal assessment. Please retake the photo and try again.' }, { status: 502, headers: NO_STORE });
    }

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
      confidencePct: Math.max(0, Math.min(100, Number(parsed.confidencePct))),
      urgency: parsed.urgency,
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
