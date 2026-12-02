import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini-server';
import { getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cropId = (body.cropId || 'beans') as CropId;
    const district = typeof body.district === 'string' && body.district.trim() ? body.district.trim() : 'Musanze';
    const soilType = typeof body.soilType === 'string' ? body.soilType : 'clay_loam';
    const season = typeof body.season === 'string' ? body.season : 'Season A';
    const areaAres = Number(body.areaAres) || 25;
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;

    const crop = getCropById(cropId);
    const langName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are a RAB Rwanda agronomy specialist. Give 3 concise, practical yield-boosting tips in ${langName} for growing ${localize(crop.name, 'en')} on ${areaAres} ares of ${soilType} soil in ${district} district during ${season}. Include spacing, fertilizer timing, and post-harvest handling.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['tips'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"tips":[]}').trim());
    return NextResponse.json({ tips: Array.isArray(parsed.tips) ? parsed.tips : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate yield advice';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
