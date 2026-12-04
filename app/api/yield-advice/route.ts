import { NextRequest, NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { generateOpenAIJson } from '@/lib/openai-server';
import { CROPS, getCropById, localize } from '@/lib/agronomy-engine';
import type { CropId, Language } from '@/lib/types';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (user?.role === 'agronome' && !(await requireAgroVetProfessional('agronomist'))) {
      return NextResponse.json({ error: 'Veterinarian accounts cannot access agronomy yield advice.' }, { status: 403, headers: NO_STORE });
    }
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400, headers: NO_STORE });
    }
    const requestedCropId = typeof body.cropId === 'string' ? body.cropId : 'beans';
    if (!CROPS.some((item) => item.id === requestedCropId)) {
      return NextResponse.json({ error: 'Unknown crop. Please select a supported crop.' }, { status: 400, headers: NO_STORE });
    }
    const cropId = requestedCropId as CropId;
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

    const tips = Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : [];
    if (user) {
      await query(
        `INSERT INTO yield_advice_requests (user_id, crop_id, district, area_ares, soil_type, season, language, tips)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
        [user.id, cropId, district, areaAres, soilType, season, language, JSON.stringify(tips)],
      );
    }
    return NextResponse.json({ tips }, { headers: NO_STORE });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate yield advice';
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE });
  }
}
