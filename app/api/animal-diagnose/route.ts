import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini-server';
import type { Language } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const species = typeof body.species === 'string' ? body.species.slice(0, 80) : '';
    const age = typeof body.age === 'string' ? body.age.slice(0, 80) : 'Not provided';
    const duration = typeof body.duration === 'string' ? body.duration.slice(0, 100) : 'Not provided';
    const district = typeof body.district === 'string' ? body.district.slice(0, 80) : 'Rwanda';
    const symptoms = Array.isArray(body.symptoms) ? body.symptoms.filter((s: unknown) => typeof s === 'string').slice(0, 20) : [];
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageMimeType = typeof body.imageMimeType === 'string' && /^image\/(jpeg|png|webp)$/.test(body.imageMimeType) ? body.imageMimeType : 'image/jpeg';

    if (!species || (symptoms.length === 0 && !imageBase64)) {
      return NextResponse.json({ error: 'Select an animal and at least one symptom or photo.' }, { status: 400 });
    }
    if (imageBase64.length > 7_000_000) {
      return NextResponse.json({ error: 'Image is too large. Please upload a smaller photo.' }, { status: 413 });
    }

    const languageName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';
    const prompt = `You are a cautious veterinary information assistant supporting livestock keepers in Rwanda. This is NOT a veterinary diagnosis. Assess the following animal case and respond strictly in ${languageName}.
Animal: ${species}
Age: ${age}
District: ${district}
Duration: ${duration}
Observed symptoms: ${symptoms.length ? symptoms.join('; ') : 'No text symptoms; inspect the photo cautiously'}.
Give a differential assessment, never claim certainty from a photo. Consider common infectious, parasitic, nutritional, toxic and environmental causes when relevant. Do not prescribe drugs, dosages, injections, or withdrawal periods. Recommend contacting a qualified veterinarian for examination and treatment. Emphasize isolation/biosecurity when contagious disease is possible, clean water, and not slaughtering or selling a sick animal until veterinary advice. If signs could indicate a notifiable outbreak or multiple sudden deaths, advise immediate contact with local veterinary authorities. Avoid panic and avoid unsupported claims.`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      const clean = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      parts.push({ inlineData: { mimeType: imageMimeType, data: clean } });
    }
    parts.push({ text: prompt });

    const response = await getGeminiClient().models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            possibleDisease: { type: Type.STRING },
            confidencePct: { type: Type.INTEGER },
            urgency: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
            summary: { type: Type.STRING },
            possibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
            immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            veterinaryCare: { type: Type.ARRAY, items: { type: Type.STRING } },
            prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
            warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['possibleDisease', 'confidencePct', 'urgency', 'summary', 'possibleCauses', 'immediateActions', 'veterinaryCare', 'prevention', 'warningSigns'],
        },
      },
    });
    const raw = (response.text ?? '').trim();
    if (!raw) return NextResponse.json({ error: 'Empty AI response.' }, { status: 502 });
    const parsed = JSON.parse(raw);
    return NextResponse.json({
      ...parsed,
      confidencePct: Math.max(0, Math.min(100, Number(parsed.confidencePct) || 0)),
      urgency: ['low', 'medium', 'high'].includes(parsed.urgency) ? parsed.urgency : 'medium',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Animal assessment failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
