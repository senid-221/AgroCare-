import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import { CROPS, SYMPTOMS, getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language, SymptomId } from '@/lib/types';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { buildCropAssessmentPrompt } from '@/lib/ai-prompts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Evidence = { name: string; description: string; score: number };
type CropHealthSuggestion = { id?: string; name?: string; scientific_name?: string; probability?: number };
type CropHealthPayload = {
  result?: {
    is_plant?: { binary?: boolean; probability?: number };
    crop?: { suggestions?: CropHealthSuggestion[] };
    disease?: { suggestions?: CropHealthSuggestion[] };
  };
};

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function diagnosticStatus(reason: string): 'connected' | 'warning' | 'error' {
  if (reason === 'api_key_missing' || reason === 'no_image' || reason === 'unsupported_format' || reason === 'not_a_plant' || reason === 'no_results') return 'warning';
  if (reason === 'ok') return 'connected';
  return 'error';
}

function safeText(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function safeList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function clampProbability(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
}

/** Pl@ntNet is a specialist plant-disease image model with limited crop coverage, so its output is supporting evidence only. */
async function queryPlantNet(imageBase64: string, imageMimeType: string, language: Language): Promise<{
  status: 'used' | 'not_configured' | 'unsupported_or_unavailable';
  reason: string;
  detail?: string;
  evidence: Evidence[];
}> {
  const plantNetKey = process.env.PLANTNET_API_KEY;
  if (!imageBase64) return { status: 'unsupported_or_unavailable', reason: 'no_image', evidence: [] };
  if (imageMimeType === 'image/webp') return { status: 'unsupported_or_unavailable', reason: 'unsupported_format', evidence: [] };
  if (!plantNetKey) return { status: 'not_configured', reason: 'api_key_missing', evidence: [] };
  try {
    const clean = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const bytes = Buffer.from(clean, 'base64');
    const mime = imageMimeType === 'image/png' ? 'image/png' : 'image/jpeg';
    const form = new FormData();
    form.append('image', new Blob([bytes], { type: mime }), mime === 'image/png' ? 'crop.png' : 'crop.jpg');
    form.append('organs', 'auto');
    form.append('lang', language === 'fr' ? 'fr' : 'en');
    const response = await fetch('https://my-api.plantnet.org/v2/diseases/identify?api-key=' + encodeURIComponent(plantNetKey) + '&nb-results=5', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(20000),
      cache: 'no-store',
    });
    if (!response.ok) {
      // Preserve the provider's actionable validation message (without exposing credentials).
      const rawError = await response.text().catch(() => '');
      let providerMessage = rawError;
      try {
        const parsedError = JSON.parse(rawError) as { message?: unknown; error?: unknown; detail?: unknown };
        providerMessage = safeText(parsedError.message, safeText(parsedError.error, safeText(parsedError.detail, rawError)));
      } catch {
        providerMessage = rawError;
      }
      const safeDetail = providerMessage
        .replace(/https?:\\/\\/[^\\s"'<>]+/gi, '[provider URL]')
        .replace(/[A-Za-z0-9_-]{24,}/g, '[redacted]')
        .replace(/api[-_ ]?key[^,;]*/gi, 'API key [redacted]')
        .replace(/\\s+/g, ' ')
        .trim()
        .slice(0, 240);
      const reason = response.status === 401 || response.status === 403
        ? 'invalid_api_key'
        : response.status === 429
          ? 'quota_exceeded'
          : `http_${response.status}`;
      console.warn('Pl@ntNet disease identification rejected request:', response.status, safeDetail || 'No provider message');
      return { status: 'unsupported_or_unavailable', reason, detail: safeDetail || undefined, evidence: [] };
    }
    const payload = await response.json() as { results?: unknown };
    const evidence = Array.isArray(payload.results)
      ? payload.results.slice(0, 5).map((item: any) => ({
          name: String(item?.name || '').slice(0, 40),
          description: String(item?.description || item?.name || 'Possible plant disease').slice(0, 180),
          score: clampProbability(item?.score),
        }))
      : [];
    return { status: evidence.length ? 'used' : 'unsupported_or_unavailable', reason: evidence.length ? 'ok' : 'no_results', evidence };
  } catch (error) {
    return { status: 'unsupported_or_unavailable', reason: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network_error', evidence: [] };
  }
}

const CROP_NAME_MAP: Array<[RegExp, CropId]> = [
  [/(bean|beans|phaseolus)/, 'beans'], [/(maize|corn|zea)/, 'maize'], [/(potato|solanumtuberosum)/, 'potatoes'],
  [/(cassava|manioc|manihot)/, 'cassava'], [/(rice|oryza)/, 'rice'], [/(tomato|tomatoes|solanumlycopersicum)/, 'tomatoes'],
  [/(coffee|coffea)/, 'coffee'], [/(banana|bananas|musa)/, 'bananas'], [/(sweetpotato|ipomoea)/, 'sweet_potatoes'],
  [/(sorghum)/, 'sorghum'], [/(wheat|triticum)/, 'wheat'], [/(millet|pennisetum)/, 'millet'],
  [/(soybean|soya|glycinemax)/, 'soybeans'], [/(groundnut|peanut|arachis)/, 'groundnuts'], [/(pea|pisumsativum)/, 'peas'],
  [/(onion|alliumcepa)/, 'onions'], [/(cabbage|brassicaoleracea)/, 'cabbage'], [/(carrot|daucuscarota)/, 'carrots'],
  [/(pepper|capsicum|chili)/, 'peppers'], [/(eggplant|aubergine|solanummelongena)/, 'eggplant'],
  [/(avocado|perseaamericana)/, 'avocado'], [/(citrus|orange|lemon)/, 'citrus'], [/(sunflower|helianthus)/, 'sunflower'],
  [/(sugarcane|saccharum)/, 'sugarcane'],
];

/** Kindwise Crop.health identifies the crop and suggests diseases from the photo. */
async function queryCropHealth(imageBase64: string, imageMimeType: string): Promise<{
  status: 'used' | 'not_configured' | 'unavailable' | 'not_a_plant';
  reason: string;
  evidence: {
    isPlant?: boolean;
    plantProbability?: number;
    cropSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
    diseaseSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
  };
  detectedCropId?: CropId;
}> {
  const empty = { cropSuggestions: [], diseaseSuggestions: [] };
  if (!imageBase64) return { status: 'unavailable', reason: 'no_image', evidence: empty };
  const cropHealthKey = process.env.CROP_HEALTH_API_KEY || process.env.KINDWISE_API_KEY;
  if (!cropHealthKey) return { status: 'not_configured', reason: 'api_key_missing', evidence: empty };
  try {
    const cleanImage = imageBase64.includes(',') ? imageBase64 : `data:${imageMimeType};base64,${imageBase64}`;
    const response = await fetch(
      'https://crop.kindwise.com/api/v1/identification?details=common_names,type&language=en&similar_images=false&async=false',
      {
        method: 'POST',
        headers: { 'Api-Key': cropHealthKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: [cleanImage] }),
        signal: AbortSignal.timeout(25000),
        cache: 'no-store',
      }
    );
    if (!response.ok) return { status: 'unavailable', reason: response.status === 401 || response.status === 403 ? 'invalid_api_key' : response.status === 429 ? 'quota_exceeded' : `http_${response.status}`, evidence: empty };
    const result = await response.json() as CropHealthPayload;
    const isPlant = result.result?.is_plant?.binary;
    const evidence = {
      isPlant: typeof isPlant === 'boolean' ? isPlant : undefined,
      plantProbability: Number.isFinite(Number(result.result?.is_plant?.probability)) ? Number(result.result?.is_plant?.probability) : undefined,
      cropSuggestions: (Array.isArray(result.result?.crop?.suggestions) ? result.result.crop.suggestions : [])
        .slice(0, 3).map((item) => ({
          name: safeText(item.name, 'Unknown crop').slice(0, 100),
          scientificName: safeText(item.scientific_name, '').slice(0, 100),
          probability: clampProbability(item.probability),
        })),
      diseaseSuggestions: (Array.isArray(result.result?.disease?.suggestions) ? result.result.disease.suggestions : [])
        .slice(0, 5).map((item) => ({
          name: safeText(item.name, 'Unknown condition').slice(0, 100),
          scientificName: safeText(item.scientific_name, '').slice(0, 100),
          probability: clampProbability(item.probability),
        })),
    };
    if (isPlant === false) return { status: 'not_a_plant', reason: 'not_a_plant', evidence };
    const topCrop = evidence.cropSuggestions[0];
    let detectedCropId: CropId | undefined;
    if (topCrop && topCrop.probability >= 0.65) {
      const normalized = `${topCrop.name} ${topCrop.scientificName}`.toLowerCase().replace(/[^a-z]/g, '');
      detectedCropId = CROP_NAME_MAP.find(([pattern]) => pattern.test(normalized))?.[1];
    }
    return { status: 'used', reason: evidence.cropSuggestions.length || evidence.diseaseSuggestions.length ? 'ok' : 'no_results', evidence, detectedCropId };
  } catch (error) {
    return { status: 'unavailable', reason: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network_error', evidence: empty };
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (user?.role === 'agronome' && !(await requireAgroVetProfessional('agronomist'))) {
      return NextResponse.json({ error: 'Veterinarian accounts cannot access crop diagnosis.' }, { status: 403, headers: NO_STORE });
    }
    if (!process.env.OPENAI_API_KEY) {
      console.error('Crop diagnosis unavailable: OPENAI_API_KEY is not configured.');
      return NextResponse.json({ error: 'AgroCare expert analysis is not available yet. Please try again later.', apiDiagnostics: [{ provider: 'OpenAI', status: 'warning', reason: 'api_key_missing' }, { provider: 'Crop.health', status: 'warning', reason: 'not_checked' }, { provider: 'Pl@ntNet', status: 'warning', reason: 'not_checked' }] }, { status: 503, headers: NO_STORE });
    }
    const body = await readJsonBody(req);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400, headers: NO_STORE });

    const requestedCropId = typeof body.cropId === 'string' ? body.cropId : 'beans';
    if (!CROPS.some((item) => item.id === requestedCropId)) {
      return NextResponse.json({ error: 'Unknown crop. Please select a supported crop.' }, { status: 400, headers: NO_STORE });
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
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413, headers: NO_STORE });
    }
    if (imageBase64 && !ALLOWED_IMAGE_MIME.has(imageMimeType)) {
      return NextResponse.json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' }, { status: 415, headers: NO_STORE });
    }
    const cleanImageBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    if (!cleanImageBase64) {
      return NextResponse.json({ error: 'A clear crop or leaf photo is required for AI diagnosis.' }, { status: 400, headers: NO_STORE });
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanImageBase64)) {
      return NextResponse.json({ error: 'Invalid image data.' }, { status: 400, headers: NO_STORE });
    }

    const crop = getCropById(cropId);
    const langName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';

    // Both photo services are independent, so they run at the same time. Waiting for one
    // after the other added up to 45 seconds to every photo assessment.
    const [plantNet, cropHealth] = await Promise.all([
      queryPlantNet(imageBase64, imageMimeType, language),
      queryCropHealth(imageBase64, imageMimeType),
    ]);
    const plantNetEvidence = plantNet.evidence;
    const plantNetStatus = imageBase64 ? plantNet.status : 'no_image' as const;
    const cropHealthEvidence = cropHealth.evidence;
    const cropHealthStatus = imageBase64 ? cropHealth.status : 'no_image' as const;
    const detectedCropId = cropHealth.detectedCropId;

    const analysisCrop = detectedCropId ? getCropById(detectedCropId) : crop;

    const promptText = buildCropAssessmentPrompt({
      langName,
      farmerCropName: 'No crop selected; legacy default only',
      farmerCropId: 'not_selected',
      analysisCropName: detectedCropId ? localize(analysisCrop.name, "en") : 'No specialist crop identification; infer from the attached image or state uncertainty',
      analysisCropId: detectedCropId || 'unknown',
      district,
      symptomIds,
      cropHealthEvidence,
      plantNetEvidence,
    });

    let parsed: Record<string, any>;
    try {
      parsed = await generateOpenAIJson({
        prompt: promptText,
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        image: { data: cleanImageBase64, mimeType: imageMimeType },
      });
    } catch (error) {
      const reason = error instanceof Error && error.name === 'TimeoutError'
        ? 'timeout'
        : error instanceof Error && /401|403|invalid.*api.?key/i.test(error.message)
          ? 'invalid_api_key'
          : error instanceof Error && /429|rate.?limit|quota/i.test(error.message)
            ? 'quota_exceeded'
            : error instanceof Error && /fetch|network|connect/i.test(error.message)
              ? 'network_error'
              : 'request_failed';
      console.error('OpenAI crop assessment failed:', reason);
      return NextResponse.json({
        error: 'AI analysis service could not complete the crop assessment.',
        apiDiagnostics: [
          { provider: 'Crop.health', status: diagnosticStatus(cropHealth.reason), reason: cropHealth.reason },
          { provider: 'Pl@ntNet', status: diagnosticStatus(plantNet.reason), reason: plantNet.reason, detail: plantNet.detail },
          { provider: 'OpenAI', status: 'error', reason },
        ],
      }, { status: 502, headers: NO_STORE });
    }

    const requiredLists = ['immediateActions', 'treatmentPlan', 'yieldProtectionAdvice'];
    const validAssessment = typeof parsed?.diseaseName === 'string' && parsed.diseaseName.trim().length > 0
      && typeof parsed?.identifiedCropName === 'string' && parsed.identifiedCropName.trim().length > 0
      && typeof parsed?.identifiedCropId === 'string'
      && typeof parsed?.summary === 'string' && parsed.summary.trim().length > 0
      && ['low', 'medium', 'high'].includes(parsed?.severity)
      && typeof parsed?.confidencePct === 'number'
      && Number.isFinite(parsed.confidencePct)
      && requiredLists.every((key) => Array.isArray(parsed?.[key]) && parsed[key].every((item: unknown) => typeof item === 'string'));
    if (!validAssessment) {
      console.error('Crop assessment rejected: OpenAI returned an incomplete diagnosis object.');
      return NextResponse.json({ error: 'AI did not return a complete crop assessment. Please retake the photo and try again.' }, { status: 502, headers: NO_STORE });
    }

    const identifiedCropName = safeText(parsed?.identifiedCropName, cropHealthEvidence.cropSuggestions[0]?.name || 'Ntibizwi neza');
    const normalizedIdentifiedCrop = identifiedCropName.toLowerCase().replace(/[^a-z]/g, '');
    const aiDetectedCropId = CROP_NAME_MAP.find(([pattern]) => pattern.test(normalizedIdentifiedCrop))?.[1];
    const modelCropId = typeof parsed?.identifiedCropId === 'string' && CROPS.some((item) => item.id === parsed.identifiedCropId) ? parsed.identifiedCropId as CropId : undefined;
    const finalDetectedCropId = detectedCropId || modelCropId || aiDetectedCropId;

    const differentials = Array.isArray(parsed?.differentials)
      ? parsed.differentials
          .filter((item: unknown) => !!item && typeof item === 'object' && !Array.isArray(item))
          .slice(0, 4)
          .map((item: any) => ({
            condition: safeText(item.condition, 'Unknown condition').slice(0, 160),
            likelihoodPct: Number.isFinite(Number(item.likelihoodPct)) ? Math.max(0, Math.min(100, Number(item.likelihoodPct))) : 0,
            supportingEvidence: safeText(item.supportingEvidence, '').slice(0, 500),
            contradictingEvidence: safeText(item.contradictingEvidence, '').slice(0, 500),
            recommendedNextCheck: safeText(item.recommendedNextCheck, '').slice(0, 400),
          }))
          .filter((item: { condition: string }) => item.condition)
      : [];

    return NextResponse.json({
      ...parsed,
      diseaseCode: safeText(parsed?.diseaseCode, 'UNKNOWN'),
      diseaseName: safeText(parsed?.diseaseName, 'Indwara itaramenyekana'),
      pathogenType: safeText(parsed?.pathogenType, ''),
      summary: safeText(parsed?.summary, 'Nta bisobanuro bihagije byabonetse.'),
      immediateActions: safeList(parsed?.immediateActions),
      treatmentPlan: safeList(parsed?.treatmentPlan),
      yieldProtectionAdvice: safeList(parsed?.yieldProtectionAdvice),
      smartNkunganireInput: safeText(parsed?.smartNkunganireInput, ''),
      severity: parsed.severity,
      confidencePct: Math.max(0, Math.min(100, Number(parsed.confidencePct))),
      source: 'openai',
      differentials,
      apiDiagnostics: [
        { provider: 'Crop.health', status: diagnosticStatus(cropHealth.reason), reason: cropHealth.reason },
        { provider: 'Pl@ntNet', status: diagnosticStatus(plantNet.reason), reason: plantNet.reason, detail: plantNet.detail },
        { provider: 'OpenAI', status: 'connected', reason: 'ok' },
      ],
      apiPipeline: {
        sequence: ['specialist_image_apis_in_parallel', 'openai_differential_review', 'agrocare_result'],
        firstStage: { cropHealth: cropHealthStatus, plantNet: plantNetStatus },
        secondStage: { provider: 'OpenAI', status: 'completed', model: process.env.OPENAI_MODEL || 'gpt-4o' },
        note: 'Model scores are not validated clinical or agronomic probabilities; confirm uncertain cases with a qualified agronomist.',
      },
      verificationStatus: ['corroborated', 'partial', 'conflicting', 'insufficient'].includes(parsed?.verificationStatus) ? parsed.verificationStatus : 'insufficient',
      agreementSummary: safeText(parsed?.agreementSummary, 'Ibisubizo ntibirahagije ngo byemezwe.'),
      evidenceGaps: safeList(parsed?.evidenceGaps),
      plantNetEvidence,
      plantNetStatus,
      cropHealthEvidence,
      cropHealthStatus,
      detectedCropId: finalDetectedCropId,
      detectedCropName: identifiedCropName,
      detectedCropProbability: cropHealthEvidence.cropSuggestions[0]?.probability ?? null,
    }, { headers: NO_STORE });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected diagnosis API error';
    console.error('Crop diagnosis failed:', message);
    return NextResponse.json({ error: 'The crop assessment could not be completed. Please try again.' }, { status: 500, headers: NO_STORE });
  }
}
