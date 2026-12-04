import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import type { Language } from '@/lib/types';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { VETERINARY_EXPERT_SYSTEM } from '@/lib/agrocare-expert-knowledge';
import { describeOutbreakIntelForPrompt, getOutbreakIntel, type OutbreakIntel } from '@/lib/outbreak-intel';

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    if (sessionUser.role === 'farmer') {
      return NextResponse.json({ error: 'This veterinary assessment is available to livestock keepers and approved Veterinarians.' }, { status: 403 });
    }
    if (sessionUser.role === 'agronome' && !(await requireAgroVetProfessional('veterinarian'))) {
      return NextResponse.json({ error: 'This veterinary assessment API is restricted to approved Veterinarians.' }, { status: 403 });
    }
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    const species = typeof body.species === 'string' ? body.species.trim().slice(0, 80) : '';
    const allowedSpecies = new Set([
      'Inka', 'Ihene', 'Intama', 'Ingurube', 'Inkoko', 'Urukwavu', 'Imbwa', 'Injangwe',
      'Inkongoro', 'Inkoko za dindiri', 'Amafi', 'Irindi tungo',
      'Cattle', 'Goat', 'Sheep', 'Pig', 'Chicken', 'Rabbit', 'Dog', 'Cat', 'Duck', 'Turkey', 'Fish', 'Other animal',
      'Bovin', 'Chèvre', 'Mouton', 'Porc', 'Poulet', 'Lapin', 'Chien', 'Chat', 'Canard', 'Dinde', 'Poisson', 'Autre animal',
    ]);
    if (!allowedSpecies.has(species)) {
      return NextResponse.json({ error: 'Choose a supported animal type.' }, { status: 400 });
    }
    const age = typeof body.age === 'string' ? body.age.slice(0, 80) : 'Not provided';
    const duration = typeof body.duration === 'string' ? body.duration.slice(0, 100) : 'Not provided';
    const district = typeof body.district === 'string' ? body.district.slice(0, 80) : 'Rwanda';
    const symptoms = Array.isArray(body.symptoms) ? body.symptoms.filter((s: unknown) => typeof s === 'string').slice(0, 20) : [];
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg';

    if (imageBase64 && !['image/jpeg', 'image/png', 'image/webp'].includes(imageMimeType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 415 });
    }
    const cleanImageBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    if (imageBase64 && !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanImageBase64)) {
      return NextResponse.json({ error: 'Invalid image data.' }, { status: 400 });
    }
    if (!species || (symptoms.length === 0 && !imageBase64)) {
      return NextResponse.json({ error: 'Select an animal and at least one symptom or photo.' }, { status: 400 });
    }
    if (imageBase64.length > 7_000_000) {
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413 });
    }

    const languageName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';

    // Animal Detect identifies animals in images; it does NOT diagnose diseases.
    // Its urban-scene endpoint is the better fit for farm/domestic settings.
    let animalImageDetection: { status: 'used' | 'not_configured' | 'no_image' | 'unavailable'; detections: Array<{ label: string; score: number; family?: string; species?: string }> } = {
      status: 'no_image',
      detections: [],
    };
    const animalDetectKey = process.env.ANIMAL_DETECT_API_KEY;
    if (imageBase64 && animalDetectKey) {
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
        const detectResponse = await fetch('https://api.animaldetect.com/v1/detect-urban', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + animalDetectKey },
          body: form,
          signal: AbortSignal.timeout(20000),
        });
        if (detectResponse.ok) {
          const detectJson = await detectResponse.json();
          animalImageDetection = {
            status: 'used',
            detections: Array.isArray(detectJson.annotations)
              ? detectJson.annotations.slice(0, 5).map((item: any) => ({
                  label: String(item.label || 'Animal detected').slice(0, 100),
                  score: Math.max(0, Math.min(1, Number(item.score) || 0)),
                  family: typeof item.taxonomy?.family === 'string' ? item.taxonomy.family : undefined,
                  species: typeof item.taxonomy?.species === 'string' ? item.taxonomy.species : undefined,
                }))
              : [],
          };
        } else {
          animalImageDetection.status = 'unavailable';
        }
      } catch {
        animalImageDetection.status = 'unavailable';
      }
    } else if (imageBase64 && !animalDetectKey) {
      animalImageDetection.status = 'not_configured';
    }

    const animalDetectionHint = animalImageDetection.detections.length
      ? animalImageDetection.detections.map((item) => `${item.label} (${Math.round(item.score * 100)}% image detector score)`).join('; ')
      : 'No animal detector labels available.';

    // Live outbreak reporting. An unreachable or stale feed must not fail the assessment,
    // and must never be described to the model as a confirmed local case.
    let outbreakIntel: OutbreakIntel = {
      status: 'unavailable',
      fetchedAt: new Date().toISOString(),
      newestPublishedAt: null,
      windowDays: 0,
      events: [],
      note: 'Outbreak lookup did not run.',
    };
    try {
      outbreakIntel = await getOutbreakIntel();
    } catch {
      outbreakIntel = { ...outbreakIntel, note: 'Outbreak lookup failed and was excluded from this assessment.' };
    }

    const prompt = `${VETERINARY_EXPERT_SYSTEM}

Assess the following animal case and respond strictly in ${languageName}. This is decision support, not a veterinary diagnosis.
Use WOAH and FAO EMPRES-i as authoritative surveillance/reference resources when discussing reportable diseases and outbreak context. These resources provide disease surveillance and reference information, not individual-animal clinical diagnoses. Do not claim that live WOAH/FAO records were queried by AgroCare.
Animal: ${species}
Age: ${age}
District: ${district}
Duration: ${duration}
Animal labels from Animal Detect (species/animal image detection only; NOT a disease result): ${animalDetectionHint}
${describeOutbreakIntelForPrompt(outbreakIntel)}
Observed symptoms: ${symptoms.length ? symptoms.join('; ') : 'No text symptoms; inspect the photo cautiously'}.
Give a differential assessment, never claim certainty from a photo. Consider common infectious, parasitic, nutritional, toxic and environmental causes when relevant. Do not prescribe drugs, dosages, injections, or withdrawal periods. Recommend contacting a qualified veterinarian for examination and treatment. Emphasize isolation/biosecurity when contagious disease is possible, clean water, and not slaughtering or selling a sick animal until veterinary advice. If signs could indicate a notifiable outbreak or multiple sudden deaths, advise immediate contact with local veterinary authorities. Avoid panic and avoid unsupported claims.`;

    // API 2: OpenAI reviews the case after the first-stage animal image detector.
    // Animal Detect classifies animal/species only; it is NOT a disease-diagnosis API.
    const parsed = await generateOpenAIJson({
      prompt: prompt + `

SECOND-STAGE VERIFICATION (API 2):
Review the animal species/image detector output and the reported symptoms.
State clearly that Animal Detect only identifies animal labels and does not confirm diseases.
Provide ranked differential diagnoses, compare them against the symptoms and species,
and explicitly mark verificationStatus (partial|conflicting|insufficient).
Do not claim that two disease-diagnosis APIs agree because the first API did not diagnose disease.
Do not provide medicines, prescriptions, doses, injections, or withdrawal periods.
If live outbreak reports were supplied, state whether this species and area plausibly overlap with them. If the outbreak lookup was not live, say no current outbreak signal was available instead of implying one exists.
If signs are severe, contagious, zoonotic, or potentially notifiable, recommend urgent veterinary examination.`,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      image: imageBase64 ? { data: imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64, mimeType: imageMimeType } : undefined,
    });

    const assessment = {
      ...parsed,
      confidencePct: Math.max(0, Math.min(100, Number(parsed.confidencePct) || 0)),
      urgency: ['low', 'medium', 'high'].includes(parsed.urgency) ? parsed.urgency : 'medium',
      animalImageDetection,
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
      outbreakIntel,
      verificationStatus: ['partial', 'conflicting', 'insufficient'].includes(parsed?.verificationStatus) ? parsed.verificationStatus : 'insufficient',
      agreementSummary: typeof parsed?.agreementSummary === 'string' ? parsed.agreementSummary.slice(0, 1200) : 'Animal image detection does not verify disease; veterinary assessment is required.',
      apiPipeline: {
        sequence: ['animal_species_detection', 'openai_second_stage_differential', 'agrocare_result'],
        firstStage: { provider: 'Animal Detect', status: animalImageDetection.status, scope: 'animal/species identification only; not disease diagnosis' },
        secondStage: { provider: 'OpenAI', status: 'completed', model: process.env.OPENAI_MODEL || 'gpt-4o-mini', scope: 'clinical symptom and image reasoning; differential assessment, not confirmed diagnosis' },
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
    return NextResponse.json(assessment, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Animal assessment failed:', error);
    return NextResponse.json({ error: 'Unable to complete the animal assessment. Please try again.' }, { status: 500 });
  }
}
