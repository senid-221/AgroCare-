import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import { getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language, SymptomId } from '@/lib/types';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (user?.role === 'agronome' && !(await requireAgroVetProfessional('agronomist'))) {
      return NextResponse.json({ error: 'Veterinarian accounts cannot access crop diagnosis.' }, { status: 403 });
    }
    const body = await req.json();
    const cropId = (body.cropId || 'beans') as CropId;
    const symptomIds = Array.isArray(body.symptomIds) ? (body.symptomIds as SymptomId[]) : [];
    const district = typeof body.district === 'string' && body.district.trim() ? body.district.trim() : 'Musanze';
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg';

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

    const promptText = `You are a senior Rwanda Agriculture and Animal Resources Development Board (RAB) plant pathologist and extension agronomist.
Analyze the crop inspection below and return structured JSON strictly in ${langName}.
- Crop: ${localize(crop.name, 'en')} (${crop.id})
- Rwanda District: ${district}
- Reported field symptom codes: ${symptomIds.length > 0 ? symptomIds.join(', ') : 'None selected (rely on attached photo)'}
- Pl@ntNet disease-image evidence (supplementary only; it may not support this crop): ${plantNetEvidence.length ? JSON.stringify(plantNetEvidence) : 'No Pl@ntNet result available'}. Treat this only as supporting evidence, never as a confirmed diagnosis.
- Context: Give practical, safe, farmer-friendly, and RAB-aligned guidance suitable for smallholder farmers, Sector Agronomists, and RAB surveillance officers. Reference Smart Nkunganire System (SNS) inputs where relevant.`;

    const parsed = await generateOpenAIJson({
      prompt: promptText,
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
      confidencePct: Math.min(98, Math.max(40, Number(parsed?.confidencePct) || 82)),
      source: 'openai',
      plantNetEvidence,
      plantNetStatus,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected diagnosis API error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
