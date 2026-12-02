import { NextRequest, NextResponse } from 'next/server';
import { generateOpenAIJson } from '@/lib/openai-server';
import { getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cropId = (body.cropId || 'beans') as CropId;
    const district = typeof body.district === 'string' && body.district.trim() ? body.district.trim() : 'Musanze';
    const soilType = typeof body.soilType === 'string' ? body.soilType.slice(0, 80) : 'clay_loam';
    const season = typeof body.season === 'string' ? body.season.slice(0, 80) : 'Season A';
    const requestedArea = Number(body.areaAres);
    const areaAres = Number.isFinite(requestedArea) ? Math.min(100000, Math.max(1, requestedArea)) : 25;
    const language = (body.language === 'en' || body.language === 'fr' ? body.language : 'rw') as Language;

    const crop = getCropById(cropId);
    const langName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English';
    const parsed = await generateOpenAIJson({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      prompt: `You are a practical Rwanda agronomy extension specialist. Give exactly 3 concise, safe, actionable yield-improvement tips in ${langName} for ${localize(crop.name, 'en')} grown on ${areaAres} ares of ${soilType} soil in ${district} District during ${season}. Cover crop spacing, appropriate fertilizer/organic-input timing, and post-harvest handling. Avoid inventing exact fertilizer rates where soil-test or local RAB recommendations are needed. Return JSON with a "tips" array of 3 strings.`,
    });

    return NextResponse.json({ tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate yield advice';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
