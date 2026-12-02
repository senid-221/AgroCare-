import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini-server';
import { getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language, SymptomId } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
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

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: cleanBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diseaseCode: { type: Type.STRING, description: 'Short uppercase ASCII code e.g. POTATO_LATE_BLIGHT' },
            diseaseName: { type: Type.STRING, description: `Disease or pest name in ${langName}` },
            pathogenType: { type: Type.STRING, description: `Pathogen or stress category in ${langName}` },
            confidencePct: { type: Type.INTEGER, description: 'Confidence percentage from 40 to 98' },
            severity: { type: Type.STRING, description: 'Must be one of: low, medium, high' },
            summary: { type: Type.STRING, description: `Concise 1-2 sentence explanation in ${langName}` },
            immediateActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `2-3 immediate field steps in ${langName}`,
            },
            treatmentPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `2 RAB-aligned treatment or Agronomist steps in ${langName}`,
            },
            yieldProtectionAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `1-2 yield protection practices in ${langName}`,
            },
            smartNkunganireInput: { type: Type.STRING, description: 'Recommended Smart Nkunganire input package' },
          },
          required: [
            'diseaseCode',
            'diseaseName',
            'pathogenType',
            'confidencePct',
            'severity',
            'summary',
            'immediateActions',
            'treatmentPlan',
            'yieldProtectionAdvice',
            'smartNkunganireInput',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return NextResponse.json({ error: 'Empty response from Gemini AI.' }, { status: 502 });
    }

    const parsed = JSON.parse(rawText);
    const normalizedSeverity =
      parsed.severity === 'high' || parsed.severity === 'medium' || parsed.severity === 'low'
        ? parsed.severity
        : 'medium';

    return NextResponse.json({
      ...parsed,
      severity: normalizedSeverity,
      confidencePct: Math.min(98, Math.max(40, Number(parsed.confidencePct) || 82)),
      source: 'gemini-ai',
      plantNetEvidence,
      plantNetStatus,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected diagnosis API error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
