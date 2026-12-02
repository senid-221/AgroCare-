'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  RefreshCw,
  Search,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { exportCasesToCsv, getCropById, localize } from '@/lib/agronomy-engine';
import type { Dictionary } from '@/lib/i18n';
import type { CaseStatus, FieldCase, Language, UserRole } from '@/lib/types';

interface CasesCollaborationViewProps {
  dict: Dictionary;
  language: Language;
  role: UserRole;
  currentUserName?: string;
  cases: FieldCase[];
  pendingSyncCount: number;
  effectiveOffline: boolean;
  onSyncAll: () => void;
  onUpdateReview: (caseId: string, caseStatus: CaseStatus, agronomeNotes: string, agronomeName: string) => void;
}

type CaseFilter = 'all' | 'pending_sync' | 'pending_agronome' | 'verified' | 'escalated_rab';

export function CasesCollaborationView({
  dict,
  language,
  role,
  currentUserName,
  cases,
  pendingSyncCount,
  effectiveOffline,
  onSyncAll,
  onUpdateReview,
}: CasesCollaborationViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<CaseFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(cases[0]?.id ?? '');
  const [agronomeName, setAgronomeName] = useState(currentUserName || '');
  const [agronomeNotes, setAgronomeNotes] = useState('');
  const [copiedUssd, setCopiedUssd] = useState(false);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((c) => {
      if (filter === 'pending_sync' && c.syncStatus !== 'pending_sync') return false;
      if (filter === 'pending_agronome' && c.caseStatus !== 'pending_agronome') return false;
      if (filter === 'verified' && c.caseStatus !== 'verified') return false;
      if (filter === 'escalated_rab' && c.caseStatus !== 'escalated_rab') return false;
      if (!q) return true;
      const cropName = localize(getCropById(c.cropId).name, language).toLowerCase();
      return (
        c.district.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.farmerName.toLowerCase().includes(q) ||
        cropName.includes(q) ||
        c.diagnosis.diseaseName.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [cases, filter, searchQuery, language]);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === selectedId) ?? filteredCases[0] ?? null,
    [cases, selectedId, filteredCases]
  );

  const handleSelectCase = (c: FieldCase) => {
    setSelectedId(c.id);
    setAgronomeNotes(c.agronomeNotes ?? '');
    if (c.agronomeName) setAgronomeName(c.agronomeName);
    setCopiedUssd(false);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyUssd = async (payload: string) => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedUssd(true);
      setTimeout(() => setCopiedUssd(false), 1800);
    } catch {
      setCopiedUssd(false);
    }
  };

  const needsAgronomeCount = cases.filter((c) => c.caseStatus === 'pending_agronome').length;
  const escalatedCount = cases.filter((c) => c.caseStatus === 'escalated_rab').length;

  return (
    <section aria-labelledby="cases-heading" className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 id="cases-heading" className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
            {dict.cases.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#4C5A67] sm:text-base">{dict.cases.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {pendingSyncCount > 0 && (
            <button
              type="button"
              onClick={onSyncAll}
              disabled={effectiveOffline}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#00549E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00427D] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={1.85} />
              <span className="tabular-nums">
                {dict.connectivity.syncNow} ({pendingSyncCount})
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              triggerDownload(exportCasesToCsv(cases), 'rab-crop-surveillance.csv', 'text/csv;charset=utf-8')
            }
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EEF4FB] whitespace-nowrap"
          >
            <Download className="h-5 w-5 text-[#00549E]" strokeWidth={1.85} />
            <span>{dict.cases.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerDownload(JSON.stringify(cases, null, 2), 'rab-crop-surveillance.json', 'application/json')
            }
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EEF4FB] whitespace-nowrap"
          >
            <Download className="h-5 w-5 text-[#0F766E]" strokeWidth={1.85} />
            <span>{dict.cases.exportJson}</span>
          </button>
        </div>
      </div>

      {/* Unboxed Summary Strip with Tabular Numerals */}
      <div className="grid grid-cols-2 gap-5 border-b border-[#E2E8F0] pb-5 sm:grid-cols-4">
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.cases.filterAll}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums sm:text-3xl">
            {cases.length}
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.cases.filterPendingSync}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#B45309] tabular-nums sm:text-3xl">
            {pendingSyncCount}
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.cases.filterNeedsAgronome}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F766E] tabular-nums sm:text-3xl">
            {needsAgronomeCount}
          </div>
        </div>
        <div>
          <div className="text-sm text-[#4C5A67]">{dict.cases.filterEscalated}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#B91C1C] tabular-nums sm:text-3xl">
            {escalatedCount}
          </div>
        </div>
      </div>

      {/* Search & Segmented Filters */}
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#4C5A67]"
            strokeWidth={1.85}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={dict.cases.searchPlaceholder}
            aria-label={dict.cases.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-white pr-4 pl-11 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#EEF4FB]/70 p-1">
          {(
            [
              ['all', dict.cases.filterAll],
              ['pending_sync', dict.cases.filterPendingSync],
              ['pending_agronome', dict.cases.filterNeedsAgronome],
              ['verified', dict.cases.filterVerified],
              ['escalated_rab', dict.cases.filterEscalated],
            ] as Array<[CaseFilter, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                filter === id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#4C5A67] hover:text-[#0F172A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column Table/Cards + Detail Panel */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white lg:col-span-7">
          {filteredCases.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 text-center">
              <p className="text-base text-[#4C5A67]">{dict.cases.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilter('all');
                }}
                className="mt-4 min-h-[46px] rounded-xl border border-[#E2E8F0] px-5 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#EEF4FB]"
              >
                {dict.cases.resetFilters}
              </button>
            </div>
          ) : (
            <>
              {/* Clean mobile card list */}
              <div className="divide-y divide-[#E2E8F0] sm:hidden">
                {filteredCases.map((c) => {
                  const isSelected = activeCase?.id === c.id;
                  const cropName = localize(getCropById(c.cropId).name, language);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCase(c)}
                      className={`w-full space-y-2 p-4 text-left transition-colors ${
                        isSelected ? 'bg-[#EEF4FB]/80' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-[#0F172A]">
                          {cropName} · {c.district}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            c.diagnosis.severity === 'high'
                              ? 'text-[#B91C1C]'
                              : c.diagnosis.severity === 'medium'
                              ? 'text-[#B45309]'
                              : 'text-[#00549E]'
                          }`}
                        >
                          {dict.wizard.severity[c.diagnosis.severity]}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-[#0F172A]">{c.diagnosis.diseaseName}</div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#4C5A67]">
                        <span>
                          {c.farmerName} · {dict.cases.statusLabels[c.caseStatus]}
                        </span>
                        <span
                          className={
                            c.syncStatus === 'pending_sync'
                              ? 'font-semibold text-[#B45309]'
                              : 'font-semibold text-[#00549E]'
                          }
                        >
                          {c.syncStatus === 'pending_sync'
                            ? dict.cases.pendingSyncLabel
                            : dict.cases.syncedLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Desktop / Tablet Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#EEF4FB]/50 text-sm font-semibold text-[#4C5A67]">
                      <th className="px-4 py-3.5">{dict.cases.colCropDistrict}</th>
                      <th className="px-4 py-3.5">{dict.cases.colDisease}</th>
                      <th className="px-4 py-3.5">{dict.cases.colSeverity}</th>
                      <th className="px-4 py-3.5">{dict.cases.colStatus}</th>
                      <th className="px-4 py-3.5 text-right">{dict.cases.colSync}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredCases.map((c) => {
                      const isSelected = activeCase?.id === c.id;
                      const cropName = localize(getCropById(c.cropId).name, language);
                      return (
                        <tr
                          key={c.id}
                          className={`transition-colors ${
                            isSelected ? 'bg-[#EEF4FB]/80' : 'hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => handleSelectCase(c)}
                              className="text-left focus-visible:outline-2 focus-visible:outline-[#00549E]"
                            >
                              <div className="text-base font-semibold text-[#0F172A]">{cropName}</div>
                              <div className="text-sm text-[#4C5A67]">
                                {c.district} · {c.farmerName}
                              </div>
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-sm font-medium text-[#0F172A]">
                            {c.diagnosis.diseaseName}
                          </td>
                          <td className="px-4 py-3.5 text-sm font-semibold">
                            <span
                              className={
                                c.diagnosis.severity === 'high'
                                  ? 'text-[#B91C1C]'
                                  : c.diagnosis.severity === 'medium'
                                  ? 'text-[#B45309]'
                                  : 'text-[#00549E]'
                              }
                            >
                              {dict.wizard.severity[c.diagnosis.severity]}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#4C5A67]">
                            {dict.cases.statusLabels[c.caseStatus]}
                          </td>
                          <td className="px-4 py-3.5 text-right text-sm font-semibold tabular-nums">
                            <span
                              className={
                                c.syncStatus === 'pending_sync' ? 'text-[#B45309]' : 'text-[#00549E]'
                              }
                            >
                              {c.syncStatus === 'pending_sync'
                                ? dict.cases.pendingSyncLabel
                                : dict.cases.syncedLabel}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Agronome / RAB Detail & Verification Panel */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          {!activeCase ? (
            <p className="text-base text-[#4C5A67]">{dict.cases.selectCasePrompt}</p>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="font-mono text-sm text-[#4C5A67] tabular-nums">
                    {activeCase.id} · {activeCase.areaAres} Ares
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[#0F172A]">
                    {activeCase.diagnosis.diseaseName}
                  </h2>
                  <p className="mt-1 text-sm text-[#4C5A67]">
                    {localize(getCropById(activeCase.cropId).name, language)} · {activeCase.district},{' '}
                    {activeCase.sector} · {activeCase.farmerName}
                  </p>
                </div>
                <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                  {activeCase.diagnosis.confidencePct}%
                </span>
              </div>

              {activeCase.imagePreview && (
                <div className="relative h-44 w-full overflow-hidden rounded-xl bg-[#EEF4FB]">
                  <Image
                    src={activeCase.imagePreview}
                    alt={activeCase.diagnosis.diseaseName}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
              )}

              <p className="text-base leading-relaxed text-[#4C5A67]">{activeCase.diagnosis.summary}</p>

              {/* Compact USSD code */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Terminal className="h-5 w-5 shrink-0 text-[#4C5A67]" strokeWidth={1.85} />
                  <span className="truncate font-mono text-sm text-[#0F172A]">
                    {activeCase.ussdPayload}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyUssd(activeCase.ussdPayload)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[#00549E] hover:bg-[#EEF4FB] whitespace-nowrap shrink-0"
                >
                  {copiedUssd ? (
                    <>
                      <ClipboardCheck className="h-4 w-4" strokeWidth={1.85} />
                      <span>{dict.cases.copiedLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.85} />
                      <span>{dict.cases.ussdCopyLabel}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Agronome / RAB Review Form */}
              <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  {dict.cases.agronomePanelTitle}{' '}
                  <span className="font-normal text-[#4C5A67]">({dict.roles[role]})</span>
                </h3>

                <div>
                  <label htmlFor="agronome-name" className="block text-sm font-medium text-[#4C5A67]">
                    {dict.cases.agronomeNameLabel}
                  </label>
                  <input
                    id="agronome-name"
                    type="text"
                    value={agronomeName}
                    onChange={(e) => setAgronomeName(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="agronome-notes" className="block text-sm font-medium text-[#4C5A67]">
                    {dict.cases.agronomeNotesLabel}
                  </label>
                  <textarea
                    id="agronome-notes"
                    rows={3}
                    value={agronomeNotes}
                    onChange={(e) => setAgronomeNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReview(activeCase.id, 'verified', agronomeNotes, agronomeName)
                    }
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#00549E] px-4 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:bg-[#00427D] whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-5 w-5" strokeWidth={1.85} />
                    <span>{dict.cases.verifyBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReview(activeCase.id, 'escalated_rab', agronomeNotes, agronomeName)
                    }
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#B45309]/50 bg-[#FEF3C7]/60 px-4 py-2.5 text-sm font-semibold text-[#78350F] hover:bg-[#FEF3C7] whitespace-nowrap"
                  >
                    <ShieldAlert className="h-5 w-5" strokeWidth={1.85} />
                    <span>{dict.cases.escalateRabBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
