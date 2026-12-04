'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bug,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleDot,
  CloudFog,
  Droplets,
  Flame,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  ScanSearch,
  SunMedium,
  Undo2,
  Upload,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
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

function apiReasonLabel(reason: string, language: Language): string {
  const labels: Record<string, Record<Language, string>> = {
    ok: { rw: 'Serivisi yakoze neza kandi yatanze amakuru.', en: 'Service responded successfully.', fr: 'Le service a répondu correctement.' },
    api_key_missing: { rw: 'API key ntiyashyizwe muri Vercel Environment Variables.', en: 'API key is missing from Vercel Environment Variables.', fr: 'La clé API manque dans les variables d’environnement Vercel.' },
    invalid_api_key: { rw: 'API key si yo cyangwa ntiyemewe n’utanga serivisi.', en: 'The API key is invalid or unauthorized.', fr: 'La clé API est invalide ou non autorisée.' },
    quota_exceeded: { rw: 'Quota cyangwa umubare w’ubusabe byarenze. Reba usage na billing bya API.', en: 'API quota or rate limit exceeded. Check API usage and billing.', fr: 'Quota ou limite de requêtes dépassée. Vérifiez l’utilisation et la facturation.' },
    timeout: { rw: 'Serivisi yatinze gusubiza. Ongera ugerageze nyuma.', en: 'The service timed out. Try again shortly.', fr: 'Le service a dépassé le délai. Réessayez plus tard.' },
    network_error: { rw: 'Habaye ikibazo cyo guhuza na serivisi. Reba internet cyangwa uko API iboneka.', en: 'Could not connect to the service. Check connectivity or provider availability.', fr: 'Connexion au service impossible. Vérifiez le réseau ou la disponibilité.' },
    unsupported_format: { rw: 'Iyi serivisi ntishyigikira ubu bwoko bw’ifoto (WebP).', en: 'This provider does not support this image format (WebP).', fr: 'Ce fournisseur ne prend pas en charge ce format d’image (WebP).' },
    no_results: { rw: 'Serivisi yarakiriye ifoto ariko ntiyabona ibimenyetso bihagije.', en: 'The provider received the image but returned no usable evidence.', fr: 'Le fournisseur a reçu l’image, mais n’a retourné aucun indice exploitable.' },
    not_a_plant: { rw: 'Ifoto yasuzumwe ntigaragaza igihingwa.', en: 'The submitted image was not identified as a plant.', fr: 'L’image envoyée n’a pas été identifiée comme une plante.' },
    no_image: { rw: 'Nta foto yagejejwe kuri iyi serivisi.', en: 'No image was sent to this provider.', fr: 'Aucune image n’a été envoyée à ce service.' },
    not_checked: { rw: 'Iyi API ntiyageragejwe kuko OpenAI itari gushyirwaho.', en: 'This API was not checked because OpenAI is not configured.', fr: 'Cette API n’a pas été vérifiée car OpenAI n’est pas configurée.' },
    request_failed: { rw: 'Ubusabe bwa AI bwanze kurangira. Reba amakuru ya API n’imiterere y’ubusabe.', en: 'The AI request failed. Check API configuration and request details.', fr: 'La requête IA a échoué. Vérifiez la configuration API et la requête.' },
  };
  if (labels[reason]) return labels[reason][language];
  const http = reason.match(/^http_(\d{3})$/);
  if (http) return language === 'rw'
    ? `Serivisi yagaruye ikosa rya HTTP ${http[1]}. Reba logs za API cyangwa status page y’utanga serivisi.`
    : language === 'fr'
      ? `Le service a renvoyé l’erreur HTTP ${http[1]}. Consultez ses journaux ou son état.`
      : `Provider returned HTTP ${http[1]}. Check provider logs or status page.`;
  return language === 'rw' ? 'Habaye ikosa ritazwi. Reba logs za seriveri.' : language === 'fr' ? 'Erreur inconnue. Consultez les journaux du serveur.' : 'Unknown error. Check server logs.';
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
  const [apiDiagnostics, setApiDiagnostics] = useState<DiagnosisResult['apiDiagnostics']>(undefined);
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
    setApiDiagnostics(undefined);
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
      if (Array.isArray(data.apiDiagnostics)) setApiDiagnostics(data.apiDiagnostics);
      if (!res.ok) {
        throw new Error(data.error || 'Diagnosis request failed');
      }
      if (data.detectedCropId && data.detectedCropProbability >= 0.65) {
        onChangeCrop(data.detectedCropId as CropId);
      }
      setDiagnosis(data as DiagnosisResult);
      setApiDiagnostics(Array.isArray(data.apiDiagnostics) ? data.apiDiagnostics : undefined);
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
    setApiDiagnostics(undefined);
    setApiError('');
    setValidationError('');
    setSelectedSymptoms([]);
    setImageDataUrl('');
    setImageKb(0);
    onStepChange(1);
  };

  const activeCropInfo = getCropById(diagnosis?.detectedCropId || selectedCrop);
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

              <div className="rounded-xl border border-[#00549E]/20 bg-[#EEF4FB] p-4">
                <div className="flex items-start gap-3">
                  <ScanSearch className="mt-0.5 h-6 w-6 shrink-0 text-[#00549E]" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {language === 'rw' ? 'Ntugomba guhitamo igihingwa.' : language === 'fr' ? 'Vous n’avez pas besoin de choisir la culture.' : 'You do not need to select a crop.'}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                      {language === 'rw' ? 'Shyiraho ifoto isobanutse. AI izabanza kumenya igihingwa kiri ku ifoto, hanyuma isuzume ibimenyetso by’indwara. Iyo itacyemeje neza, izakubwira ko hakenewe andi makuru aho gukeka.' : language === 'fr' ? 'Ajoutez une photo nette. L’IA identifiera d’abord la culture, puis examinera les signes de maladie. En cas de doute, elle demandera des informations supplémentaires au lieu de deviner.' : 'Upload a clear photo. AI will identify the crop first, then assess disease signs. If it is uncertain, it will ask for more information instead of guessing.'}
                    </p>
                  </div>
                </div>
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
                  {selectedDistrict}
                </span>
              </div>

              {/* Required real field photo for live AI assessment */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <label
                    htmlFor="leaf-photo-input"
                    className="relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#00549E]/50 bg-[#F8FAFC] p-5 text-center transition-colors hover:bg-[#EEF4FB] focus-within:outline-none focus-within:ring-2 focus-within:ring-[#00549E]"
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
                      onChange={handlePhotoUpload}
                      aria-label={language === 'rw' ? 'Hitamo ifoto y’igihingwa muri telefoni' : 'Choose a crop photo from your device'}
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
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
                <div
                  role="status"
                  aria-live="polite"
                  aria-label={language === 'rw' ? 'AI iri gusuzuma ifoto' : language === 'fr' ? 'L’IA analyse la photo' : 'AI is analyzing the photo'}
                  className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D8E5F2] bg-gradient-to-b from-[#F4F8FD] to-white p-5 sm:p-7"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                      <motion.div
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full border border-[#00549E]/15"
                        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 0.25, 0.7] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <motion.div
                        aria-hidden="true"
                        className="absolute inset-3 rounded-full border-2 border-dashed border-[#00549E]/35"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                      />
                      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00549E] text-white shadow-lg shadow-[#00549E]/20">
                        <ScanSearch className="h-9 w-9" strokeWidth={1.6} />
                      </div>
                      <motion.span
                        aria-hidden="true"
                        className="absolute right-2 top-3 h-3 w-3 rounded-full bg-[#16A36A] ring-4 ring-white"
                        animate={{ scale: [1, 1.25, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    </div>
                    <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#00549E]">
                      AgroCare AI
                    </p>
                    <h2 className="mt-2 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
                      {language === 'rw' ? 'AI iri gusuzuma ifoto yawe' : language === 'fr' ? 'L’IA analyse votre photo' : 'AI is analyzing your photo'}
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#526274]">
                      {language === 'rw'
                        ? 'Turabanza kumenya igihingwa, tugereranye ibimenyetso n’amakuru y’indwara, hanyuma dutegure inama zikwiriye.'
                        : language === 'fr'
                        ? 'Nous identifions la culture, comparons les symptômes aux données sur les maladies, puis préparons des recommandations.'
                        : 'We identify the crop, compare visible symptoms with disease evidence, then prepare practical recommendations.'}
                    </p>
                  </div>

                  <div className="mt-7 space-y-3">
                    <div className="flex items-center gap-3 rounded-xl border border-[#DCE7F2] bg-white/90 p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FB] text-[#00549E]">
                        <ScanSearch className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#172B43]">
                          {language === 'rw' ? 'Kumenya igihingwa kiri ku ifoto' : language === 'fr' ? 'Identifier la culture sur la photo' : 'Identify the crop in the photo'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {language === 'rw' ? 'Gusesengura ifoto n’imiterere y’igihingwa' : language === 'fr' ? 'Examiner l’image et les caractéristiques de la plante' : 'Examining the image and plant characteristics'}
                        </p>
                      </div>
                      <motion.span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#00549E]" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-[#DCE7F2] bg-white/90 p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FB] text-[#00549E]">
                        <Activity className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#172B43]">
                          {language === 'rw' ? 'Kugereranya ibimenyetso n’indwara zishoboka' : language === 'fr' ? 'Comparer les symptômes aux maladies possibles' : 'Compare symptoms with possible diseases'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {language === 'rw' ? 'Guhuza ibisubizo by’ubushakashatsi bwihariye' : language === 'fr' ? 'Croiser les résultats des services spécialisés' : 'Cross-checking specialist image-analysis results'}
                        </p>
                      </div>
                      <motion.span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#00549E]" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.1, repeat: Infinity, delay: 0.35 }} />
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-[#DCE7F2] bg-white/90 p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FB] text-[#00549E]">
                        <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#172B43]">
                          {language === 'rw' ? 'Gutegura ibisubizo n’inama zifatika' : language === 'fr' ? 'Préparer les résultats et les conseils pratiques' : 'Prepare findings and practical recommendations'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {language === 'rw' ? 'Gusuzuma amakuru mbere yo gutanga igisubizo' : language === 'fr' ? 'Vérifier les éléments avant de présenter le résultat' : 'Reviewing the evidence before presenting the result'}
                        </p>
                      </div>
                      <motion.span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#00549E]" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.1, repeat: Infinity, delay: 0.7 }} />
                    </div>
                  </div>

                  <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[#DCE7F2]" aria-hidden="true">
                    <motion.div
                      className="h-full w-1/3 rounded-full bg-[#00549E]"
                      animate={{ x: ['-100%', '300%'] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>
                  <p className="mt-3 text-center text-xs text-[#64748B]">
                    {language === 'rw' ? 'Bitewe n’ingano y’ifoto n’ubushakashatsi, bishobora gufata akanya. Ntufunge iyi paji.' : language === 'fr' ? 'La durée dépend de la photo et de l’analyse. Ne fermez pas cette page.' : 'Analysis time depends on the photo and evidence. Please keep this page open.'}
                  </p>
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
                  {apiDiagnostics && apiDiagnostics.length > 0 && (
                    <div className="space-y-3 rounded-xl border border-[#CBD5E1] bg-white p-4" role="status" aria-live="polite">
                      <h4 className="text-sm font-bold text-[#0F172A]">
                        {language === 'rw' ? 'Imikorere ya APIs n’impamvu' : language === 'fr' ? 'État des API et explications' : 'API status and explanations'}
                      </h4>
                      {apiDiagnostics.map((item) => (
                        <div key={item.provider} className="flex items-start gap-3 border-t border-[#E2E8F0] pt-3 first:border-0 first:pt-0">
                          {item.status === 'connected' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0F172A]">{item.provider}</p>
                            <p className="text-xs leading-relaxed text-[#475569]">{apiReasonLabel(item.reason, language)}</p>
                              {'detail' in item && item.detail ? (
                                <p className="rounded-md bg-[#FEF2F2] px-2.5 py-2 text-xs leading-relaxed text-[#991B1B]">
                                  {language === 'rw' ? 'Ibisobanuro by’utanga API: ' : language === 'fr' ? 'Détail du fournisseur : ' : 'Provider detail: '}{item.detail}
                                </p>
                              ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onStepChange(2)}
                      className="min-h-[44px] rounded-lg bg-[#00549E] px-4 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#00427D]"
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
                        <div className="text-sm text-[#4C5A67]">{dict.wizard.verification.title}</div>
                        <div className="mt-1 text-sm font-bold text-[#0F172A]">
                          {diagnosis.verificationStatus
                            ? dict.wizard.verification[diagnosis.verificationStatus]
                            : dict.wizard.verification.insufficient}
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
                  {((diagnosis.apiDiagnostics || apiDiagnostics)?.length ?? 0) > 0 && (
                    <div className="space-y-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4" role="status" aria-live="polite">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-[#00549E]" />
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {language === 'rw' ? 'Imikorere ya APIs n’impamvu' : language === 'fr' ? 'État des API et explications' : 'API status and explanations'}
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {(diagnosis.apiDiagnostics || apiDiagnostics || []).map((item) => (
                          <div key={item.provider} className="flex items-start gap-3 border-t border-[#E2E8F0] pt-3 first:border-0 first:pt-0">
                            {item.status === 'connected'
                              ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                              : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />}
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[#0F172A]">{item.provider}</span>
                                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.status === 'connected' ? 'bg-[#DCFCE7] text-[#166534]' : item.status === 'warning' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                                  {item.status === 'connected' ? (language === 'rw' ? 'Irakora' : language === 'fr' ? 'Connectée' : 'Connected') : item.status === 'warning' ? (language === 'rw' ? 'Iburira' : language === 'fr' ? 'Attention' : 'Warning') : (language === 'rw' ? 'Ikosa' : language === 'fr' ? 'Erreur' : 'Error')}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-[#475569]">{apiReasonLabel(item.reason, language)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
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
