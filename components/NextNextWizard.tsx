'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bug,
  Candy,
  Carrot,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleDot,
  Citrus,
  CloudFog,
  Droplets,
  Flame,
  Flower,
  Flower2,
  Grape,
  Leaf,
  Loader2,
  Nut,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  SunMedium,
  Undo2,
  Upload,
  Wheat,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CROPS,
  RWANDA_DISTRICTS,
  SYMPTOMS,
  formatUssdReport,
  getCropById,
  localize,
} from '@/lib/agronomy-engine';
import { compressImageForLowBandwidth } from '@/lib/image-compress';
import { AiFollowUpChat } from './AiFollowUpChat';
import type { Dictionary } from '@/lib/i18n';
import type {
  CropId,
  DiagnosisResult,
  FieldCase,
  Language,
  SymptomId,
  UserRole,
} from '@/lib/types';

/**
 * Crops without a verified field photo get a distinct icon tile. A photo of a
 * different crop is never substituted, because the picker is used to identify
 * the crop a farmer is about to be advised on.
 */
const CROP_PLACEHOLDER: Record<string, { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; tint: string }> = {
  sweet_potatoes: { Icon: Sprout, tint: 'bg-[#FDF6E3]' },
  sorghum: { Icon: Wheat, tint: 'bg-[#FBF0DC]' },
  wheat: { Icon: Wheat, tint: 'bg-[#FAF6DD]' },
  millet: { Icon: Wheat, tint: 'bg-[#F1F6DE]' },
  soybeans: { Icon: Sprout, tint: 'bg-[#EAF5E7]' },
  groundnuts: { Icon: Nut, tint: 'bg-[#F5EEE3]' },
  peas: { Icon: Sprout, tint: 'bg-[#E6F5EE]' },
  onions: { Icon: Flower2, tint: 'bg-[#F3EDF9]' },
  cabbage: { Icon: Flower2, tint: 'bg-[#E4F4F1]' },
  carrots: { Icon: Carrot, tint: 'bg-[#FCEDE0]' },
  peppers: { Icon: Flower, tint: 'bg-[#FBE9EA]' },
  eggplant: { Icon: Grape, tint: 'bg-[#EFE7F7]' },
  avocado: { Icon: Leaf, tint: 'bg-[#E9F3E4]' },
  citrus: { Icon: Citrus, tint: 'bg-[#FBF5D9]' },
  sunflower: { Icon: Flower, tint: 'bg-[#FCF2D8]' },
  sugarcane: { Icon: Candy, tint: 'bg-[#EFF1EC]' },
};

interface NextNextWizardProps {
  dict: Dictionary;
  language: Language;
  role: UserRole;
  currentUserName?: string;
  effectiveOffline: boolean;
  lowDataMode: boolean;
  wizardStep: 1 | 2 | 3 | 4;
  onStepChange: (step: 1 | 2 | 3 | 4) => void;
  selectedCrop: CropId;
  onChangeCrop: (crop: CropId) => void;
  selectedDistrict: string;
  onChangeDistrict: (district: string) => void;
  areaAres: number;
  onChangeAreaAres: (ares: number) => void;
  onSaveCase: (newCase: FieldCase) => Promise<void>;
  onGoToCases: () => void;
}

const SYMPTOM_ICONS: Record<SymptomId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  yellow_leaves: SunMedium,
  brown_spots: CircleDot,
  wilting: Droplets,
  white_mold: CloudFog,
  rust_pustules: Flame,
  leaf_curl: Undo2,
  stem_rot: AlertTriangle,
  insect_holes: Bug,
  mosaic_streaks: Activity,
  fruit_lesions: CircleAlert,
};

export function NextNextWizard({
  dict,
  language,
  currentUserName,
  effectiveOffline,
  lowDataMode,
  wizardStep,
  onStepChange,
  selectedCrop,
  onChangeCrop,
  selectedDistrict,
  onChangeDistrict,
  areaAres,
  onChangeAreaAres,
  onSaveCase,
  onGoToCases,
}: NextNextWizardProps) {
  const [sector, setSector] = useState('');
  const [farmerName, setFarmerName] = useState(currentUserName || '');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomId[]>([]);
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [imageKb, setImageKb] = useState<number>(0);
  const [validationError, setValidationError] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string>('');
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [submittedCaseId, setSubmittedCaseId] = useState<string>('');
  const [savingCase, setSavingCase] = useState(false);
  const [sectorOptions, setSectorOptions] = useState<Array<{ code: string; name: string }>>([]);
  const [sectorLookup, setSectorLookup] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');

  // Sectors come from the seeded Rwanda hierarchy, so the farmer picks a real
  // Umurenge instead of typing one. Offline or on failure the text box stays usable.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (effectiveOffline) {
        setSectorOptions([]);
        setSectorLookup('idle');
        return;
      }
      setSectorLookup('loading');
      try {
        const request = (query: string) => fetch(`/api/locations?${query}`, { credentials: 'same-origin', cache: 'no-store' })
          .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`locations ${response.status}`))));
        const wanted = selectedDistrict.trim().toLowerCase();
        const districts = await request('level=district');
        const match = (Array.isArray(districts?.items) ? districts.items : [])
          .find((item: { name?: string }) => String(item?.name || '').trim().toLowerCase() === wanted);
        const districtCode = match ? String(match.code) : wanted.replace(/[^a-z0-9]/g, '');
        const sectors = await request(`level=sector&parent=${encodeURIComponent(districtCode)}`);
        const list = (Array.isArray(sectors?.items) ? sectors.items : [])
          .map((item: { code?: string; name?: string }) => ({ code: String(item?.code || ''), name: String(item?.name || '') }))
          .filter((item: { code: string; name: string }) => item.code && item.name);
        if (cancelled) return;
        if (!list.length) {
          setSectorOptions([]);
          setSectorLookup('failed');
          return;
        }
        setSectorOptions(list);
        setSectorLookup('ready');
      } catch {
        if (!cancelled) {
          setSectorOptions([]);
          setSectorLookup('failed');
        }
      }
    })();
    return () => { cancelled = true; };
  }, [selectedDistrict, effectiveOffline]);

  const steps: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
    { num: 1, label: dict.wizard.step1Label },
    { num: 2, label: dict.wizard.step2Label },
    { num: 3, label: dict.wizard.step3Label },
    { num: 4, label: dict.wizard.step4Label },
  ];

  const toggleSymptom = (id: SymptomId) => {
    setValidationError('');
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValidationError('');
    try {
      const compressed = await compressImageForLowBandwidth(file, lowDataMode);
      setImageDataUrl(compressed.dataUrl);
      setImageMimeType(compressed.mimeType);
      setImageKb(compressed.kbSize);
    } catch {
      setValidationError('Could not process selected photo.');
    }
  };

  const runDiagnosis = async () => {
    if (!imageDataUrl) {
      setValidationError(
        language === 'rw'
          ? 'Banza wohereze ifoto isobanutse y’igihingwa cyangwa ikibabi kugira ngo AI igisuzume.'
          : language === 'fr'
          ? 'Ajoutez une photo nette de la plante ou de la feuille avant de lancer l’analyse.'
          : 'Upload a clear photo of the crop or leaf before starting the AI assessment.'
      );
      return;
    }
    if (effectiveOffline) {
      setValidationError(language === 'rw'
        ? 'Isuzuma nyaryo rya AI risaba internet. Nta bisubizo bya demo cyangwa offline bikoreshwa.'
        : 'A live AI assessment requires an internet connection. Demo/offline diagnosis is disabled.');
      return;
    }

    setValidationError('');
    setApiError('');
    setSubmittedCaseId('');
    onStepChange(3);
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCrop,
          symptomIds: selectedSymptoms,
          district: selectedDistrict,
          language,
          imageBase64: imageDataUrl && imageDataUrl.startsWith('data:') ? imageDataUrl : '',
          imageMimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Diagnosis request failed');
      }
      if (data.detectedCropId && data.detectedCropProbability >= 0.65) {
        onChangeCrop(data.detectedCropId as CropId);
      }
      setDiagnosis(data as DiagnosisResult);
    } catch (err) {
      const msg = err instanceof Error ? err.message : dict.wizard.aiErrorNotice;
      setApiError(msg);
      setDiagnosis(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveAndSubmit = async () => {
    if (!diagnosis || savingCase) return;
    setSavingCase(true);
    const id = `AC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomUUID()}`;
    const ussdPayload = formatUssdReport({
      cropId: selectedCrop,
      district: selectedDistrict,
      areaAres,
      diagnosis,
      symptomIds: selectedSymptoms,
    });
    const newCase: FieldCase = {
      id,
      createdAt: new Date().toISOString(),
      cropId: selectedCrop,
      district: selectedDistrict,
      sector: sector.trim() || 'Center',
      farmerName: farmerName.trim() || 'Umuhinzi',
      farmerPhone: farmerPhone.trim() || undefined,
      areaAres,
      symptomIds: selectedSymptoms,
      diagnosis,
      syncStatus: effectiveOffline ? 'pending_sync' : 'synced',
      caseStatus: 'pending_agronome',
      imagePreview: imageDataUrl || undefined,
      ussdPayload,
    };
    try {
      await onSaveCase(newCase);
      setSubmittedCaseId(id);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Case could not be saved.');
    } finally {
      setSavingCase(false);
    }
  };

  const resetWizard = () => {
    setSubmittedCaseId('');
    setDiagnosis(null);
    setApiError('');
    setValidationError('');
    setSelectedSymptoms([]);
    setImageDataUrl('');
    setImageKb(0);
    onStepChange(1);
  };

  const activeCropInfo = getCropById(selectedCrop);
  const previewUssd = diagnosis
    ? formatUssdReport({
        cropId: selectedCrop,
        district: selectedDistrict,
        areaAres,
        diagnosis,
        symptomIds: selectedSymptoms,
      })
    : '';

  return (
    <section aria-labelledby="wizard-heading" className="space-y-6">
      {/* Clean Hero & Guided Stepper */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold tracking-wide uppercase text-[#334155]">{dict.wizard.kicker}</p>
        <h1
          id="wizard-heading"
          className="max-w-2xl text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl"
        >
          {dict.wizard.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#0F172A] sm:text-base">
          {dict.wizard.subtitle}
        </p>

        {/* Next-Next Step Indicator */}
        <ol className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
          {steps.map((s) => {
            const isCurrent = wizardStep === s.num;
            const isCompleted = wizardStep > s.num;
            return (
              <li key={s.num}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.num <= wizardStep || (s.num === 3 && diagnosis)) {
                      onStepChange(s.num);
                    }
                  }}
                  disabled={s.num > wizardStep && !(s.num === 3 && diagnosis)}
                  className={`flex min-h-[50px] w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition-colors whitespace-nowrap ${
                    isCurrent
                      ? 'border-[#00549E] bg-[#00549E] text-[#F8FAFC]'
                      : isCompleted
                      ? 'border-[#00549E]/40 bg-[#EEF4FB] text-[#0F172A]'
                      : 'border-[#E2E8F0] bg-white text-[#4C5A67] disabled:opacity-60'
                  }`}
                >
                  <span className="truncate">{s.label}</span>
                  {isCompleted && <Check className="h-5 w-5 shrink-0 text-[#00549E]" strokeWidth={2.2} />}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Main Wizard Surface */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-5 sm:p-8">
        <AnimatePresence mode="wait">
          {wizardStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <h2 className="text-lg font-semibold text-[#0F172A] sm:text-xl">{dict.wizard.cropQuestion}</h2>
                <span className="text-sm font-semibold text-[#4C5A67] tabular-nums whitespace-nowrap shrink-0">
                  1 / 4
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
                {CROPS.map((crop) => {
                  const isSelected = selectedCrop === crop.id;
                  const placeholder = CROP_PLACEHOLDER[crop.id];
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => onChangeCrop(crop.id)}
                      className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                        isSelected
                          ? 'border-[#00549E] bg-[#EEF4FB] ring-2 ring-[#00549E]/20'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#00549E]/50'
                      }`}
                    >
                      <div className={`relative h-24 w-full overflow-hidden sm:h-28 ${placeholder ? placeholder.tint : 'bg-[#EEF4FB]'}`}>
                        {crop.sampleImage ? (
                          <Image
                            src={crop.sampleImage}
                            alt={localize(crop.name, language)}
                            fill
                            sizes="(max-width: 640px) 46vw, 230px"
                            referrerPolicy="no-referrer"
                            className="object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <placeholder.Icon
                              className="h-11 w-11 text-[#1F3A5F]/70 transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12"
                              strokeWidth={1.5}
                            />
                          </div>
                        )}
                        {isSelected && (
                          <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#00549E] text-white shadow-xs">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </span>
                        )}
                      </div>
                      <div className="px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] sm:text-base">
                        {localize(crop.name, language)}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="wizard-district" className="block text-sm font-semibold text-[#0F172A]">
                    {dict.wizard.districtLabel}
                  </label>
                  <select
                    id="wizard-district"
                    value={selectedDistrict}
                    onChange={(e) => {
                      onChangeDistrict(e.target.value);
                      setSector('');
                    }}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none"
                  >
                    {RWANDA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="wizard-sector" className="block text-sm font-semibold text-[#0F172A]">
                    {dict.wizard.sectorLabel}
                  </label>
                  {sectorLookup === 'ready' || sectorLookup === 'loading' ? (
                    <select
                      id="wizard-sector"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      disabled={sectorLookup === 'loading'}
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none disabled:opacity-60"
                    >
                      <option value="">
                        {sectorLookup === 'loading' ? dict.wizard.sectorLoading : dict.wizard.sectorPlaceholder}
                      </option>
                      {sectorOptions.map((s) => (
                        <option key={s.code} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="wizard-sector"
                      type="text"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder={dict.wizard.sectorPlaceholder}
                      className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#00549E] focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="wizard-area" className="block text-sm font-semibold text-[#0F172A]">
                    {dict.wizard.areaLabel}
                  </label>
                  <input
                    id="wizard-area"
                    type="number"
                    min={1}
                    max={5000}
                    value={areaAres}
                    onChange={(e) => onChangeAreaAres(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A] tabular-nums focus:border-[#00549E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-farmer" className="block text-sm font-semibold text-[#0F172A]">
                    {dict.wizard.farmerLabel}
                  </label>
                  <input
                    id="wizard-farmer"
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A] focus:border-[#00549E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E2E8F0] pt-5">
                <button
                  type="button"
                  onClick={() => onStepChange(2)}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#00549E] px-7 py-3 text-base font-semibold text-[#F8FAFC] transition-colors hover:bg-[#00427D] whitespace-nowrap sm:w-auto"
                >
                  <span>{dict.wizard.nextBtn}</span>
                  <ArrowRight className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>
            </motion.div>
          )}

          {wizardStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A] sm:text-xl">{dict.wizard.step2Title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#4C5A67] sm:text-base">{dict.wizard.step2Hint}</p>
                </div>
                <span className="text-sm font-medium text-[#4C5A67] tabular-nums">
                  {localize(activeCropInfo.name, language)} · {selectedDistrict}
                </span>
              </div>

              {/* Required real field photo for live AI assessment */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <label
                    htmlFor="leaf-photo-input"
                    className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#00549E]/50 bg-[#F8FAFC] p-5 text-center transition-colors hover:bg-[#EEF4FB]"
                  >
                    <Camera className="h-7 w-7 text-[#00549E]" strokeWidth={1.85} />
                    <span className="mt-2.5 text-base font-semibold text-[#0F172A]">
                      {language === 'rw' ? 'Ongeraho ifoto isabwa' : language === 'fr' ? 'Ajouter une photo obligatoire' : 'Upload required photo'}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#4C5A67]">
                      <Upload className="h-4 w-4" strokeWidth={1.85} />
                      <span>JPG / PNG</span>
                    </span>
                    <input
                      id="leaf-photo-input"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>

                  {imageDataUrl && (
                    <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <div className="relative h-40 w-full overflow-hidden rounded-md bg-[#EEF4FB]">
                        <Image
                          src={imageDataUrl}
                          alt="Crop leaf preview"
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#4C5A67]">
                        <span className="tabular-nums">
                          {dict.wizard.compressedNotice} ({imageKb} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setImageDataUrl('');
                            setImageKb(0);
                          }}
                          className="font-medium text-[#B45309] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Visual Symptom Checkboxes */}
                <div className="space-y-3.5 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-[#0F172A]">
                      {dict.wizard.symptomsTitle}
                    </span>
                    <span className="text-sm font-medium text-[#4C5A67] tabular-nums">
                      {selectedSymptoms.length} {dict.wizard.selectedCount}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SYMPTOMS.map((symptom) => {
                      const active = selectedSymptoms.includes(symptom.id);
                      const Icon = SYMPTOM_ICONS[symptom.id] || Leaf;
                      return (
                        <button
                          key={symptom.id}
                          type="button"
                          onClick={() => toggleSymptom(symptom.id)}
                          aria-pressed={active}
                          className={`flex min-h-[72px] items-start gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                            active
                              ? 'border-[#00549E] bg-[#EEF4FB] text-[#0F172A]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#4C5A67] hover:border-[#00549E]/40'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              active ? 'text-[#00549E]' : 'text-[#4C5A67]'
                            }`}
                            strokeWidth={1.85}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-[#0F172A]">
                              {localize(symptom.label, language)}
                            </div>
                            <div className="mt-1 text-xs leading-snug text-[#4C5A67]">
                              {localize(symptom.shortHint, language)}
                            </div>
                          </div>
                          {active && (
                            <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#00549E]" strokeWidth={2.2} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {validationError && (
                <p role="alert" className="text-base font-medium text-[#B91C1C]">
                  {validationError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onStepChange(1)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-base font-medium text-[#0F172A] hover:bg-[#EEF4FB] whitespace-nowrap"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={1.85} />
                  <span>{dict.wizard.backBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void runDiagnosis()}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-[#00549E] px-7 py-3 text-base font-semibold text-[#F8FAFC] transition-colors hover:bg-[#00427D] whitespace-nowrap"
                >
                  <span>{dict.wizard.analyzeBtn}</span>
                  <ArrowRight className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>
            </motion.div>
          )}

          {wizardStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              {isAnalyzing && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#00549E]" strokeWidth={1.75} />
                  <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
                    {dict.wizard.analyzingTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[#4C5A67]">{dict.wizard.analyzingSub}</p>
                </div>
              )}

              {!isAnalyzing && apiError && (
                <div className="space-y-4 rounded-lg border border-[#B45309]/40 bg-[#FEF3C7]/40 p-5">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" strokeWidth={1.75} />
                    <div>
                      <h3 className="text-base font-semibold text-[#0F172A]">{dict.wizard.aiErrorNotice}</h3>
                      <p className="mt-1 text-sm text-[#4C5A67]">{apiError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onStepChange(2)}
                      className="min-h-[44px] rounded-lg bg-[#00549E] px-4 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#00427D]"
                    >
                      {dict.wizard.backBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepChange(2)}
                      className="min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#EEF4FB]"
                    >
                      {dict.wizard.backBtn}
                    </button>
                  </div>
                </div>
              )}

              {!isAnalyzing && !apiError && diagnosis && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-[#4C5A67]">
                        <span>
                          {diagnosis.source === 'openai'
                            ? dict.wizard.diagnosisSourceAi
                            : dict.wizard.diagnosisSourceOffline}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{diagnosis.pathogenType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{diagnosis.diseaseCode}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">{diagnosis.diseaseName}</h2>
                      <p className="max-w-2xl text-base leading-relaxed text-[#4C5A67]">
                        {diagnosis.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-6 border-t border-[#E2E8F0] pt-3 sm:border-t-0 sm:pt-0">
                      <div>
                        <div className="text-sm text-[#4C5A67]">{dict.wizard.confidence}</div>
                        <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
                          {diagnosis.confidencePct}%
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-[#4C5A67]">{dict.wizard.severityLabel}</div>
                        <div
                          className={`inline-flex items-center gap-2 text-base font-bold ${
                            diagnosis.severity === 'high'
                              ? 'text-[#B91C1C]'
                              : diagnosis.severity === 'medium'
                              ? 'text-[#B45309]'
                              : 'text-[#00549E]'
                          }`}
                        >
                          <ShieldAlert className="h-5 w-5" strokeWidth={1.85} />
                          <span>{dict.wizard.severity[diagnosis.severity]}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {diagnosis.cropHealthStatus && (
                    <div className={`space-y-3 rounded-xl border p-4 ${
                      diagnosis.cropHealthStatus === 'used'
                        ? 'border-[#B7D7C8] bg-[#F0FDF4]'
                        : 'border-[#FCD34D] bg-[#FFFBEB]'
                    }`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#166534]">Crop.health · {language === 'rw' ? 'Kumenya igihingwa ku ifoto' : language === 'fr' ? 'Identification de la culture' : 'AI crop detection'}</h3>
                        <span className="text-xs font-semibold text-[#475569]">
                          {diagnosis.cropHealthStatus === 'used'
                            ? (language === 'rw' ? 'Byagenze neza' : 'Connected')
                            : diagnosis.cropHealthStatus === 'not_configured'
                            ? (language === 'rw' ? 'Ntikora ubu' : language === 'fr' ? 'Indisponible' : 'Not available')
                            : diagnosis.cropHealthStatus === 'not_a_plant'
                            ? (language === 'rw' ? 'Ntabwo ari igihingwa' : 'Not a plant')
                            : diagnosis.cropHealthStatus === 'no_image'
                            ? (language === 'rw' ? 'Nta foto' : 'No image')
                            : (language === 'rw' ? 'Serivisi ntiyabonetse' : 'Service unavailable')}
                        </span>
                      </div>
                      {diagnosis.cropHealthEvidence?.cropSuggestions?.length ? (
                        <div className="space-y-1.5 text-sm text-[#334155]">
                          <p className="text-xs text-[#475569]">{language === 'rw' ? 'Ibihingwa byagaragajwe na AI:' : 'Detected crop candidates:'}</p>
                          {diagnosis.cropHealthEvidence.cropSuggestions.slice(0, 3).map((item, index) => (
                            <div key={item.name + index} className="flex flex-wrap justify-between gap-2">
                              <span className="font-medium">{item.name}{item.scientificName ? ` · ${item.scientificName}` : ''}</span>
                              <span className="font-semibold tabular-nums">{Math.round(item.probability * 100)}%</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#475569]">
                          {diagnosis.cropHealthStatus === 'not_configured'
                            ? (language === 'rw' ? 'Igenzura ry\'ifoto ry\'igihingwa ntirikora ubu. Fata ifoto isobanutse cyangwa wereke igihingwa Agronome.' : language === 'fr' ? 'La vérification par photo n\'est pas disponible. Prenez une photo nette ou montrez la plante à un Agronome.' : 'Photo-based crop checking is unavailable right now. Take a clear photo or show the plant to an Agronomist.')
                            : (language === 'rw' ? 'Nta gisubizo cyizewe cyabonetse ku ifoto. Gerageza ifoto isobanutse, yerekana igihingwa neza.' : 'No reliable crop result was returned. Try a clear photo showing the plant.')}
                        </p>
                      )}
                      {diagnosis.cropHealthEvidence?.diseaseSuggestions?.length ? (
                        <div className="border-t border-[#D1D5DB] pt-2">
                          <p className="mb-1 text-xs font-semibold text-[#475569]">{language === 'rw' ? 'Ibimenyetso by’indwara byabonetse:' : 'Disease model signals:'}</p>
                          {diagnosis.cropHealthEvidence.diseaseSuggestions.slice(0, 3).map((item, index) => (
                            <div key={item.name + index} className="flex flex-wrap justify-between gap-2 text-sm text-[#334155]">
                              <span>{item.name}</span>
                              <span className="font-semibold tabular-nums">{Math.round(item.probability * 100)}%</span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  )}

                  {Array.isArray(diagnosis.plantNetEvidence) && diagnosis.plantNetEvidence.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-[#B7D7C8] bg-[#F0FDF4] p-4">
                      <h3 className="text-sm font-bold text-[#166534]">Pl@ntNet · {language === 'rw' ? 'Ibimenyetso by’indwara z’ibihingwa' : language === 'fr' ? 'Indices de maladies végétales' : 'Plant disease image evidence'}</h3>
                      <p className="text-xs text-[#475569]">{language === 'rw' ? 'Ibisubizo bifasha mu isuzuma; ntibihamya indwara.' : language === 'fr' ? 'Indices complémentaires, non une confirmation.' : 'Supporting evidence only, not a confirmed diagnosis.'}</p>
                      <ul className="space-y-1 text-sm text-[#334155]">
                        {diagnosis.plantNetEvidence.slice(0, 3).map((item, index) => (
                          <li key={item.name + index} className="flex flex-wrap justify-between gap-2">
                            <span>{item.description || item.name}</span>
                            <span className="font-semibold tabular-nums">{Math.round(item.score * 100)}%</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {diagnosis.verificationStatus && (
                    <div className={`space-y-2 rounded-xl border p-4 ${
                      diagnosis.verificationStatus === 'corroborated'
                        ? 'border-[#B7D7C8] bg-[#F0FDF4]'
                        : diagnosis.verificationStatus === 'partial'
                        ? 'border-[#CBD5E1] bg-[#F8FAFC]'
                        : diagnosis.verificationStatus === 'conflicting'
                        ? 'border-[#FCD34D] bg-[#FFFBEB]'
                        : 'border-[#FECACA] bg-[#FEF2F2]'
                    }`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                          <ShieldCheck className="h-4 w-4 text-[#00549E]" strokeWidth={1.85} />
                          {dict.wizard.verification.title}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            diagnosis.verificationStatus === 'corroborated'
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : diagnosis.verificationStatus === 'partial'
                              ? 'bg-[#EEF4FB] text-[#00549E]'
                              : diagnosis.verificationStatus === 'conflicting'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {dict.wizard.verification[diagnosis.verificationStatus]}
                        </span>
                      </div>
                      {diagnosis.agreementSummary ? (
                        <p className="text-sm leading-relaxed text-[#334155]">{diagnosis.agreementSummary}</p>
                      ) : null}
                      {Array.isArray(diagnosis.evidenceGaps) && diagnosis.evidenceGaps.length > 0 ? (
                        <div className="border-t border-[#D1D5DB] pt-2">
                          <p className="mb-1 text-xs font-semibold text-[#475569]">{dict.wizard.verification.gapsTitle}</p>
                          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#475569]">
                            {diagnosis.evidenceGaps.slice(0, 4).map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      <p className="text-xs text-[#64748B]">{dict.wizard.verification.hint}</p>
                    </div>
                  )}

                  {Array.isArray(diagnosis.differentials) && diagnosis.differentials.length > 0 && (
                    <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A]">{dict.wizard.differentials.title}</h3>
                        <p className="mt-0.5 text-xs text-[#475569]">{dict.wizard.differentials.subtitle}</p>
                      </div>
                      <ol className="space-y-3">
                        {diagnosis.differentials.slice(0, 4).map((item, index) => (
                          <li key={index} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#0F172A]">
                                <span className="mr-1.5 text-[#475569] tabular-nums">{index + 1}.</span>{item.condition}
                              </span>
                              <span className="text-xs font-semibold text-[#00549E] tabular-nums">{item.likelihoodPct}%</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                              <div className="h-full rounded-full bg-[#00549E]" style={{ width: `${Math.max(2, Math.min(100, item.likelihoodPct))}%` }} />
                            </div>
                            <dl className="mt-2 space-y-1 text-xs leading-relaxed">
                              {item.supportingEvidence ? (
                                <div><dt className="inline font-semibold text-[#166534]">{dict.wizard.differentials.supports}: </dt><dd className="inline text-[#334155]">{item.supportingEvidence}</dd></div>
                              ) : null}
                              {item.contradictingEvidence ? (
                                <div><dt className="inline font-semibold text-[#B45309]">{dict.wizard.differentials.against}: </dt><dd className="inline text-[#334155]">{item.contradictingEvidence}</dd></div>
                              ) : null}
                              {item.recommendedNextCheck ? (
                                <div><dt className="inline font-semibold text-[#00549E]">{dict.wizard.differentials.nextCheck}: </dt><dd className="inline text-[#334155]">{item.recommendedNextCheck}</dd></div>
                              ) : null}
                            </dl>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {dict.wizard.immediateTitle}
                      </h3>
                      <ul className="space-y-2.5 text-base leading-relaxed text-[#4C5A67]">
                        {diagnosis.immediateActions.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#00549E]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {dict.wizard.treatmentTitle}
                      </h3>
                      <ul className="space-y-2.5 text-base leading-relaxed text-[#4C5A67]">
                        {diagnosis.treatmentPlan.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#B45309]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {dict.wizard.yieldTitle}
                      </h3>
                      <ul className="space-y-2.5 text-base leading-relaxed text-[#4C5A67]">
                        {diagnosis.yieldProtectionAdvice.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#0F766E]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 text-sm text-[#4C5A67]">
                        <span className="font-semibold text-[#0F172A]">{dict.wizard.snsInputLabel}: </span>
                        <span>{diagnosis.smartNkunganireInput}</span>
                      </div>
                    </div>
                  </div>

                  <AiFollowUpChat
                    language={language}
                    contextType="crop"
                    offline={effectiveOffline}
                    caseSummary={{
                      crop: localize(activeCropInfo.name, language),
                      district: selectedDistrict,
                      diseaseName: diagnosis.diseaseName,
                      pathogenType: diagnosis.pathogenType,
                      severity: diagnosis.severity,
                      confidencePct: diagnosis.confidencePct,
                      verificationStatus: diagnosis.verificationStatus,
                      summary: diagnosis.summary,
                      agreementSummary: diagnosis.agreementSummary,
                    }}
                  />

                  <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => onStepChange(2)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-base font-medium text-[#0F172A] hover:bg-[#EEF4FB] whitespace-nowrap"
                    >
                      <ArrowLeft className="h-5 w-5" strokeWidth={1.85} />
                      <span>{dict.wizard.backBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onStepChange(4)}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-[#00549E] px-7 py-3 text-base font-semibold text-[#F8FAFC] transition-colors hover:bg-[#00427D] whitespace-nowrap"
                    >
                      <span>{dict.wizard.nextBtn}</span>
                      <ArrowRight className="h-5 w-5" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {wizardStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              {submittedCaseId ? (
                <div className="space-y-5 py-4">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#00549E]" strokeWidth={1.9} />
                    <div>
                      <h2 className="text-xl font-bold text-[#0F172A] sm:text-2xl">{dict.wizard.submittedSuccess}</h2>
                      <p className="mt-1.5 text-base text-[#4C5A67] tabular-nums">
                        ID: <span className="font-mono font-semibold text-[#0F172A]">{submittedCaseId}</span> ·{' '}
                        {effectiveOffline ? dict.cases.pendingSyncLabel : dict.cases.syncedLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onGoToCases}
                      className="min-h-[48px] rounded-xl bg-[#00549E] px-6 py-2.5 text-base font-semibold text-[#F8FAFC] hover:bg-[#00427D]"
                    >
                      {dict.wizard.viewInCasesBtn}
                    </button>
                    <button
                      type="button"
                      onClick={resetWizard}
                      className="min-h-[48px] rounded-xl border border-[#E2E8F0] bg-white px-6 py-2.5 text-base font-medium text-[#0F172A] hover:bg-[#EEF4FB]"
                    >
                      {dict.wizard.startAnotherBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="border-b border-[#E2E8F0] pb-4">
                    <h2 className="text-xl font-bold text-[#0F172A] sm:text-2xl">{dict.wizard.step4Title}</h2>
                    <p className="mt-1 text-base text-[#4C5A67]">{dict.wizard.step4Sub}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="wizard-phone" className="block text-sm font-medium text-[#4C5A67]">
                        {dict.wizard.phoneLabel}
                      </label>
                      <input
                        id="wizard-phone"
                        type="tel"
                        placeholder="078..."
                        value={farmerPhone}
                        onChange={(e) => setFarmerPhone(e.target.value)}
                        className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-base text-[#0F172A] tabular-nums focus:border-[#00549E] focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="text-sm font-medium text-[#4C5A67]">
                        {dict.wizard.ussdPreviewLabel}
                      </div>
                      <div className="mt-1.5 min-h-[48px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3 font-mono text-sm text-[#0F172A] break-all">
                        {previewUssd}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => onStepChange(3)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-base font-medium text-[#0F172A] hover:bg-[#EEF4FB] whitespace-nowrap"
                    >
                      <ArrowLeft className="h-5 w-5" strokeWidth={1.85} />
                      <span>{dict.wizard.backBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveAndSubmit()}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-[#00549E] px-7 py-3 text-base font-semibold text-[#F8FAFC] transition-colors hover:bg-[#00427D] whitespace-nowrap"
                    >
                      <Check className="h-5 w-5" strokeWidth={2.1} />
                      <span>
                        {effectiveOffline ? dict.wizard.saveOfflineBtn : dict.wizard.submitOnlineBtn}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
