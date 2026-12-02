'use client';

import React, { useMemo, useState } from 'react';
import { Loader2, Sparkles, TrendingUp } from 'lucide-react';
import {
  CROPS,
  RWANDA_DISTRICTS,
  calculateYieldPlan,
  localize,
} from '@/lib/agronomy-engine';
import type { Dictionary } from '@/lib/i18n';
import type {
  CropId,
  InputTier,
  Language,
  SeasonType,
  SoilType,
} from '@/lib/types';

interface YieldOptimizerViewProps {
  dict: Dictionary;
  language: Language;
  effectiveOffline: boolean;
  selectedCrop: CropId;
  onChangeCrop: (crop: CropId) => void;
  selectedDistrict: string;
  onChangeDistrict: (district: string) => void;
  areaAres: number;
  onChangeAreaAres: (ares: number) => void;
}

const SEASONS: SeasonType[] = [
  'Season A (Nzeri - Mutarama)',
  'Season B (Gashyantare - Kamena)',
  'Season C (Kamena - Nzeri)',
];

export function YieldOptimizerView({
  dict,
  language,
  effectiveOffline,
  selectedCrop,
  onChangeCrop,
  selectedDistrict,
  onChangeDistrict,
  areaAres,
  onChangeAreaAres,
}: YieldOptimizerViewProps) {
  const [soilType, setSoilType] = useState<SoilType>('volcanic');
  const [season, setSeason] = useState<SeasonType>(SEASONS[0]);
  const [inputTier, setInputTier] = useState<InputTier>('standard');
  const [aiTips, setAiTips] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const plan = useMemo(
    () =>
      calculateYieldPlan({
        cropId: selectedCrop,
        areaAres,
        soilType,
        season,
        inputTier,
        district: selectedDistrict,
      }),
    [selectedCrop, areaAres, soilType, season, inputTier, selectedDistrict]
  );

  const handleAskAiTips = async () => {
    setAiError('');
    setAiLoading(true);
    try {
      const res = await fetch('/api/yield-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCrop,
          district: selectedDistrict,
          soilType,
          season,
          areaAres,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch AI advice');
      setAiTips(Array.isArray(data.tips) ? data.tips : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI advisor.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section aria-labelledby="yield-heading" className="space-y-7">
      <div className="border-b border-[#E2E8F0] pb-4">
        <h1 id="yield-heading" className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
          {dict.yield.title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#4C5A67] sm:text-base">{dict.yield.subtitle}</p>
      </div>

      {/* Parameter Controls */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        <div>
          <label htmlFor="yield-crop" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.cropLabel}
          </label>
          <select
            id="yield-crop"
            value={selectedCrop}
            onChange={(e) => onChangeCrop(e.target.value as CropId)}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A]"
          >
            {CROPS.map((c) => (
              <option key={c.id} value={c.id}>
                {localize(c.name, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="yield-district" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.districtLabel}
          </label>
          <select
            id="yield-district"
            value={selectedDistrict}
            onChange={(e) => onChangeDistrict(e.target.value)}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A]"
          >
            {RWANDA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="yield-area" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.areaLabel}
          </label>
          <input
            id="yield-area"
            type="number"
            min={1}
            max={5000}
            value={areaAres}
            onChange={(e) => onChangeAreaAres(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A] tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="yield-soil" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.soilLabel}
          </label>
          <select
            id="yield-soil"
            value={soilType}
            onChange={(e) => setSoilType(e.target.value as SoilType)}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A]"
          >
            {(Object.keys(dict.yield.soilTypes) as SoilType[]).map((s) => (
              <option key={s} value={s}>
                {dict.yield.soilTypes[s]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="yield-season" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.seasonLabel}
          </label>
          <select
            id="yield-season"
            value={season}
            onChange={(e) => setSeason(e.target.value as SeasonType)}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A]"
          >
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="yield-tier" className="block text-sm font-medium text-[#4C5A67]">
            {dict.yield.inputTierLabel}
          </label>
          <select
            id="yield-tier"
            value={inputTier}
            onChange={(e) => setInputTier(e.target.value as InputTier)}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A]"
          >
            {(Object.keys(dict.yield.inputTiers) as InputTier[]).map((t) => (
              <option key={t} value={t}>
                {dict.yield.inputTiers[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Strip */}
      <div className="grid grid-cols-2 gap-5 rounded-2xl border border-[#E2E8F0] bg-[#EEF4FB]/60 p-5 sm:grid-cols-4 sm:p-6">
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.yield.expectedHarvest}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums sm:text-3xl">
            {plan.expectedYieldKg.toLocaleString('en-US')} kg
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.yield.yieldRate}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#00549E] tabular-nums sm:text-3xl">
            {plan.yieldPerHaTons} t/ha
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.yield.estimatedValue}</div>
          <div className="mt-1 font-mono text-xl font-bold text-[#0F172A] tabular-nums sm:text-2xl">
            {plan.estimatedRevenueRwf.toLocaleString('en-US')} RWF
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.yield.blightRisk}</div>
          <div
            className={`mt-1 text-xl font-bold sm:text-2xl ${
              plan.blightRiskLevel === 'high'
                ? 'text-[#B91C1C]'
                : plan.blightRiskLevel === 'medium'
                ? 'text-[#B45309]'
                : 'text-[#00549E]'
            }`}
          >
            {dict.wizard.severity[plan.blightRiskLevel]}
          </div>
        </div>
      </div>

      {/* Inputs & Recommendations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#0F172A]">{dict.yield.inputsTitle}</h2>
          <dl className="mt-4 divide-y divide-[#E2E8F0] text-base">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4C5A67]">{dict.yield.seedLabel}</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {plan.seedRequiredKg} kg
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4C5A67]">{dict.yield.fertilizerLabel}</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {plan.npkOrDapKg} kg
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4C5A67]">{dict.yield.ureaLabel}</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">{plan.ureaKg} kg</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4C5A67]">{dict.yield.compostLabel}</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {plan.organicCompostKg.toLocaleString('en-US')} kg
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4C5A67]">{dict.yield.limeLabel}</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">{plan.limeKg} kg</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <TrendingUp className="h-5 w-5 text-[#00549E]" strokeWidth={1.85} />
              <span>{dict.yield.guidanceTitle}</span>
            </h2>

            {!effectiveOffline && (
              <button
                type="button"
                onClick={() => void handleAskAiTips()}
                disabled={aiLoading}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#00549E]/40 bg-[#EEF4FB] px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#DBEAFE] disabled:opacity-60"
              >
                {aiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#00549E]" strokeWidth={1.85} />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#00549E]" strokeWidth={1.85} />
                )}
                <span>{aiLoading ? dict.yield.aiTipsLoading : dict.yield.askAiTipsBtn}</span>
              </button>
            )}
          </div>

          <ul className="space-y-3 text-base leading-relaxed text-[#4C5A67]">
            {plan.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#00549E]" />
                <span>{localize(rec, language)}</span>
              </li>
            ))}
          </ul>

          {aiError && <p className="text-sm font-medium text-[#B91C1C]">{aiError}</p>}

          {aiTips.length > 0 && (
            <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4">
              <h3 className="text-sm font-semibold text-[#00549E]">{dict.yield.aiTipsTitle}</h3>
              <ul className="space-y-2.5 text-base leading-relaxed text-[#0F172A]">
                {aiTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#0F766E]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
