import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import { CROPS, SYMPTOMS, getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language, SymptomId } from '@/lib/types';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { CROP_EXPERT_SYSTEM } from '@/lib/agrocare-expert-knowledge';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (user?.role === 'agronome' && !(await requireAgroVetProfessional('agronomist'))) {
      return NextResponse.json({ error: 'Veterinarian accounts cannot access crop diagnosis.' }, { status: 403 });
    }
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    const requestedCropId = typeof body.cropId === 'string' ? body.cropId : 'beans';
    if (!CROPS.some((item) => item.id === requestedCropId)) {
      return NextResponse.json({ error: 'Unknown crop. Please select a supported crop.' }, { status: 400 });
    }
    const cropId = requestedCropId as CropId;
    const validSymptoms = new Set(SYMPTOMS.map((item) => item.id));
    const symptomIds = Array.isArray(body.symptomIds)
      ? body.symptomIds.filter((item: unknown): item is SymptomId => typeof item === 'string' && validSymptoms.has(item as SymptomId)).slice(0, 20)
      : [];
    const district = typeof body.district === 'string' && body.district.trim() ? body.district.trim() : 'Musanze';
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg';
    if (imageBase64.length > 7_000_000) {
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413 });
    }
    const allowedImageMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (imageBase64 && !allowedImageMimeTypes.has(imageMimeType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 415 });
    }

    if (symptomIds.length === 0 && !imageBase64) {
      return NextResponse.json(
        { error: 'Please select at least one symptom or attach a crop photo.' },
        { status: 400 }
      );
    }

    const crop = getCropById(cropId);
    const langName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';

    // Pl@ntNet is used as a specialist plant-disease image signal. It supports
    // only a limited set of crops/pathologies, so its result is supplementary.
    let plantNetEvidence: Array<{ name: string; description: string; score: number }> = [];
    let plantNetStatus: 'used' | 'not_configured' | 'no_image' | 'unsupported_or_unavailable' = 'no_image';
    const plantNetKey = process.env.PLANTNET_API_KEY;
    if (imageBase64 && plantNetKey) {
      try {
        const clean = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        const bytes = Buffer.from(clean, 'base64');
        const mime = imageMimeType === 'image/png' ? 'image/png' : 'image/jpeg';
        const form = new FormData();
        form.append('images', new Blob([bytes], { type: mime }), mime === 'image/png' ? 'crop.png' : 'crop.jpg');
        form.append('organs', 'auto');
        form.append('lang', language === 'fr' ? 'fr' : 'en');
        const plantNetResponse = await fetch('https://my-api.plantnet.org/v2/diseases/identify?api-key=' + encodeURIComponent(plantNetKey) + '&nb-results=5', {
          method: 'POST',
          body: form,
          signal: AbortSignal.timeout(20000),
        });
        if (plantNetResponse.ok) {
          const plantNetJson = await plantNetResponse.json();
          plantNetEvidence = Array.isArray(plantNetJson.results)
            ? plantNetJson.results.slice(0, 5).map((item: any) => ({
                name: String(item.name || '').slice(0, 40),
                description: String(item.description || item.name || 'Possible plant disease').slice(0, 180),
                score: Math.max(0, Math.min(1, Number(item.score) || 0)),
              }))
            : [];
          plantNetStatus = plantNetEvidence.length ? 'used' : 'unsupported_or_unavailable';
        } else {
          plantNetStatus = 'unsupported_or_unavailable';
        }
      } catch {
        plantNetStatus = 'unsupported_or_unavailable';
      }
    } else if (imageBase64 && !plantNetKey) {
      plantNetStatus = 'not_configured';
    }

    // Kindwise Crop.health provides a dedicated crop + disease image model.
    // Keep the API key server-side; never expose it to the browser.
    type CropHealthSuggestion = { id?: string; name?: string; scientific_name?: string; probability?: number };
    type CropHealthPayload = {
      access_token?: string;
      status?: string;
      result?: {
        is_plant?: { binary?: boolean; probability?: number };
        crop?: { suggestions?: CropHealthSuggestion[] };
        disease?: { suggestions?: CropHealthSuggestion[] };
      };
    };
    const cropHealthKey = process.env.CROP_HEALTH_API_KEY || process.env.KINDWISE_API_KEY;
    let cropHealthStatus: 'used' | 'not_configured' | 'no_image' | 'unavailable' | 'not_a_plant' = 'no_image';
    let cropHealthEvidence: {
      isPlant?: boolean;
      plantProbability?: number;
      cropSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
      diseaseSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
    } = { cropSuggestions: [], diseaseSuggestions: [] };
    let detectedCropId: CropId | undefined;

    const mapDetectedCrop = (name: string): CropId | undefined => {
      const normalized = name.toLowerCase().replace(/[^a-z]/g, '');
      if (/(bean|beans|phaseolus)/.test(normalized)) return 'beans';
      if (/(maize|corn|zea)/.test(normalized)) return 'maize';
      if (/(potato|solanumtuberosum)/.test(normalized)) return 'potatoes';
      if (/(cassava|manioc|manihot)/.test(normalized)) return 'cassava';
      if (/(rice|oryza)/.test(normalized)) return 'rice';
      if (/(tomato|tomatoes|solanumlycopersicum)/.test(normalized)) return 'tomatoes';
      if (/(coffee|coffea)/.test(normalized)) return 'coffee';
      if (/(banana|bananas|musa)/.test(normalized)) return 'bananas';
      if (/(sweetpotato|ipomoea)/.test(normalized)) return 'sweet_potatoes';
      if (/(sorghum)/.test(normalized)) return 'sorghum';
      if (/(wheat|triticum)/.test(normalized)) return 'wheat';
      if (/(millet|pennisetum)/.test(normalized)) return 'millet';
      if (/(soybean|soya|glycinemax)/.test(normalized)) return 'soybeans';
      if (/(groundnut|peanut|arachis)/.test(normalized)) return 'groundnuts';
      if (/(pea|pisumsativum)/.test(normalized)) return 'peas';
      if (/(onion|alliumcepa)/.test(normalized)) return 'onions';
      if (/(cabbage|brassicaoleracea)/.test(normalized)) return 'cabbage';
      if (/(carrot|daucuscarota)/.test(normalized)) return 'carrots';
      if (/(pepper|capsicum|chili)/.test(normalized)) return 'peppers';
      if (/(eggplant|aubergine|solanummelongena)/.test(normalized)) return 'eggplant';
      if (/(avocado|perseaamericana)/.test(normalized)) return 'avocado';
      if (/(citrus|orange|lemon)/.test(normalized)) return 'citrus';
      if (/(sunflower|helianthus)/.test(normalized)) return 'sunflower';
      if (/(sugarcane|saccharum)/.test(normalized)) return 'sugarcane';
      return undefined;
    };

    if (imageBase64 && cropHealthKey) {
      try {
        const cleanImage = imageBase64.includes(',') ? imageBase64 : `data:${imageMimeType};base64,${imageBase64}`;
        const cropHealthResponse = await fetch(
          'https://crop.kindwise.com/api/v1/identification?details=common_names,type&language=en&similar_images=false&async=false',
          {
            method: 'POST',
            headers: { 'Api-Key': cropHealthKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ images: [cleanImage] }),
            signal: AbortSignal.timeout(25000),
            cache: 'no-store',
          }
        );
        if (cropHealthResponse.ok) {
          const result = (await cropHealthResponse.json()) as CropHealthPayload;
          const isPlant = result.result?.is_plant?.binary;
          cropHealthEvidence = {
            isPlant: typeof isPlant === 'boolean' ? isPlant : undefined,
            plantProbability: Number.isFinite(Number(result.result?.is_plant?.probability))
              ? Number(result.result?.is_plant?.probability)
              : undefined,
            cropSuggestions: (Array.isArray(result.result?.crop?.suggestions) ? result.result.crop.suggestions : [])
              .slice(0, 3).map((item) => ({
                name: safeCropText(item.name, 'Unknown crop'),
                scientificName: safeCropText(item.scientific_name, ''),
                probability: clampProbability(item.probability),
              })),
            diseaseSuggestions: (Array.isArray(result.result?.disease?.suggestions) ? result.result.disease.suggestions : [])
              .slice(0, 5).map((item) => ({
                name: safeCropText(item.name, 'Unknown condition'),
                scientificName: safeCropText(item.scientific_name, ''),
                probability: clampProbability(item.probability),
              })),
          };
          if (isPlant === false) {
            cropHealthStatus = 'not_a_plant';
          } else {
            cropHealthStatus = 'used';
            const topCrop = cropHealthEvidence.cropSuggestions[0];
            if (topCrop && topCrop.probability >= 0.65) {
              detectedCropId = mapDetectedCrop(topCrop.name) || mapDetectedCrop(topCrop.scientificName);
            }
          }
        } else {
          cropHealthStatus = 'unavailable';
        }
      } catch {
        cropHealthStatus = 'unavailable';
      }
    } else if (imageBase64 && !cropHealthKey) {
      cropHealthStatus = 'not_configured';
    }

    function safeCropText(value: unknown, fallback: string): string {
      return typeof value === 'string' && value.trim() ? value.trim().slice(0, 100) : fallback;
    }
    function clampProbability(value: unknown): number {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
    }

    const analysisCrop = detectedCropId ? getCropById(detectedCropId) : crop;

    const promptText = `${CROP_EXPERT_SYSTEM}

You are also a Rwanda-focused senior crop pathologist and extension agronomist.
Analyze the crop inspection below and return structured JSON strictly in ${langName}.
- Farmer-selected crop: ${localize(crop.name, 'en')} (${crop.id})
- Crop used for this assessment after image cross-check: ${localize(analysisCrop.name, 'en')} (${analysisCrop.id})
- Rwanda District: ${district}
- Reported field symptom codes: ${symptomIds.length > 0 ? symptomIds.join(', ') : 'None selected (rely on attached photo)'}
- Kindwise Crop.health crop identification and disease evidence: ${JSON.stringify(cropHealthEvidence)}. Treat model probabilities as image-model scores, not guaranteed real-world accuracy. If the image is not a plant or crop confidence is weak, say that the photo is insufficient and request a clearer image. If the top crop differs from the farmer-selected crop, explicitly mention the mismatch and prefer the model crop only when its probability is at least 0.65.
- Pl@ntNet disease-image evidence (supplementary only; it may not support this crop): ${plantNetEvidence.length ? JSON.stringify(plantNetEvidence) : 'No Pl@ntNet result available'}. Treat this only as supporting evidence, never as a confirmed diagnosis.
- Context: Give practical, safe, farmer-friendly guidance suitable for smallholder farmers, Sector Agronomists, and RAB surveillance officers. Reference Smart Nkunganire System (SNS) inputs where relevant. Never fabricate approved chemical products or rates. Include evidence, alternatives, confidence limits, and escalation criteria.`;

    // API 2: OpenAI independently reviews the specialist image-model evidence above.
    // The specialist APIs run first; this call is deliberately made only after they finish.
    const parsed = await generateOpenAIJson({
      prompt: promptText + `

SECOND-STAGE VERIFICATION (API 2):
You are reviewing the first-stage specialist API evidence, not starting from a blank case.
Compare your differential with Kindwise Crop.health and Pl@ntNet outputs. Explicitly identify:
1) diagnoses supported by both sources,
2) disagreements or unsupported first-stage suggestions,
3) whether image quality/crop identity is sufficient,
4) what additional field evidence is needed.
Do not treat either API score as a calibrated probability of real-world correctness.
If evidence conflicts or is weak, set confidencePct low and clearly recommend in-person agronomist verification.
Return the normal diagnosis JSON plus verificationStatus (corroborated|partial|conflicting|insufficient), agreementSummary, and evidenceGaps.`,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      image: imageBase64 ? { data: imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64, mimeType: imageMimeType } : undefined,
    });

    const normalizedSeverity =
      parsed.severity === 'high' || parsed.severity === 'medium' || parsed.severity === 'low'
        ? parsed.severity
        : 'medium';

    const safeText = (value: unknown, fallback: string) =>
      typeof value === 'string' && value.trim() ? value.trim() : fallback;
    const safeList = (value: unknown): string[] =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

    return NextResponse.json({
      ...parsed,
      diseaseCode: safeText(parsed?.diseaseCode, 'UNKNOWN'),
      diseaseName: safeText(parsed?.diseaseName, 'Indwara itaramenyekana'),
      pathogenType: safeText(parsed?.pathogenType, 'Unknown'),
      summary: safeText(parsed?.summary, 'Nta bisobanuro bihagije byabonetse.'),
      immediateActions: safeList(parsed?.immediateActions),
      treatmentPlan: safeList(parsed?.treatmentPlan),
      yieldProtectionAdvice: safeList(parsed?.yieldProtectionAdvice),
      smartNkunganireInput: safeText(parsed?.smartNkunganireInput, ''),
      severity: normalizedSeverity,
      confidencePct: Number.isFinite(Number(parsed?.confidencePct)) ? Math.max(0, Math.min(100, Number(parsed.confidencePct))) : 0,
      source: 'openai',
      apiPipeline: {
        sequence: ['specialist_image_apis', 'openai_second_stage_review', 'agrocare_result'],
        firstStage: {
          cropHealth: cropHealthStatus,
          plantNet: plantNetStatus,
        },
        secondStage: { provider: 'OpenAI', status: 'completed', model: process.env.OPENAI_MODEL || 'gpt-4o-mini' },
        note: 'Model scores are not validated clinical/agronomic probabilities; confirm uncertain cases with a qualified agronomist.',
      },
      verificationStatus: ['corroborated', 'partial', 'conflicting', 'insufficient'].includes(parsed?.verificationStatus) ? parsed.verificationStatus : 'insufficient',
      agreementSummary: safeText(parsed?.agreementSummary, 'Ibisubizo ntibirahagije ngo byemezwe.'),
      evidenceGaps: safeList(parsed?.evidenceGaps),
      plantNetEvidence,
      plantNetStatus,
      cropHealthEvidence,
      cropHealthStatus,
      detectedCropId,
      detectedCropName: cropHealthEvidence.cropSuggestions[0]?.name || null,
      detectedCropProbability: cropHealthEvidence.cropSuggestions[0]?.probability ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected diagnosis API error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
