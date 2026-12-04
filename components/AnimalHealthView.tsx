'use client';

import React, { useState } from 'react';
import { Activity, AlertTriangle, ArrowRight, Camera, CheckCircle2, HeartPulse, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { compressImageForLowBandwidth } from '@/lib/image-compress';
import { AiFollowUpChat } from './AiFollowUpChat';
import type { Language } from '@/lib/types';

type AnimalDiagnosis = {
  possibleDisease: string;
  confidencePct: number;
  urgency: 'low' | 'medium' | 'high';
  summary: string;
  possibleCauses: string[];
  immediateActions: string[];
  veterinaryCare: string[];
  prevention: string[];
  warningSigns: string[];
  animalImageDetection?: { status: 'used' | 'not_configured' | 'no_image' | 'unavailable'; detections: Array<{ label: string; score: number; family?: string; species?: string }> };
  referenceSources?: Array<{ provider: string; name: string; url: string; scope: string; status: string }>;
  verificationStatus?: 'partial' | 'conflicting' | 'insufficient';
  agreementSummary?: string;
  differentials?: Array<{ condition: string; likelihoodPct: number; supportingEvidence: string; contradictingEvidence: string; recommendedNextCheck: string }>;
  outbreakIntel?: {
    status: 'live' | 'stale' | 'no_match' | 'unavailable' | 'disabled';
    fetchedAt: string;
    newestPublishedAt: string | null;
    windowDays: number;
    note: string;
    events: Array<{ title: string; url: string; publishedAt: string; source: string; diseases: string[]; places: string[] }>;
  };
};

interface AnimalHealthViewProps {
  language: Language;
  district: string;
  currentUserName?: string;
  effectiveOffline: boolean;
}

const COPY = {
  rw: {
    eyebrow: 'AGROCARE · UBWOROZI',
    title: 'Gusuzuma indwara z’amatungo',
    subtitle: 'Hitamo ubwoko bw’itungo, sobanura ibimenyetso cyangwa wohereze ifoto kugira ngo ubone amakuru y’ibanze afasha kwihutira gufata icyemezo.',
    animal: 'Ubwoko bw’itungo',
    species: ['Inka', 'Ihene', 'Intama', 'Ingurube', 'Inkoko', 'Urukwavu', 'Imbwa', 'Injangwe', 'Inkongoro', 'Inkoko za dindiri', 'Amafi', 'Irindi tungo'],
    age: 'Imyaka cyangwa amezi',
    district: 'Akarere',
    symptoms: 'Ibimenyetso wabonye',
    symptomsList: ['Kunanirwa kurya cyangwa kunywa', 'Kugira umuriro', 'Guhitwa cyangwa kuruka', 'Gukorora cyangwa guhumeka nabi', 'Kubyimba', 'Kugenda bigoranye cyangwa gucumbagira', 'Kuva amaraso cyangwa ibisebe', 'Kugabanuka kw’amata cyangwa umusaruro', 'Gupfa kw’amatungo mu buryo butunguranye', 'Ibindi bimenyetso'],
    duration: 'Bimaze igihe kingana iki?',
    durationPlaceholder: 'Urugero: iminsi 2',
    photo: 'Ifoto y’itungo (irakenewe)',
    upload: 'Ongeraho ifoto',
    analyze: 'Suzuma ibimenyetso',
    analyzing: 'Turimo gusesengura...',
    result: 'Ibisubizo by’isuzuma ry’ibanze',
    possible: 'Indwara ishobora kuba ihari',
    summary: 'Ibisobanuro',
    causes: 'Impamvu zishobora kubitera',
    actions: 'Ibyo wakora nonaha',
    vet: 'Ibyo kuganiraho na veterineri',
    prevention: 'Uburyo bwo kwirinda',
    warning: 'Ibimenyetso bisaba ubufasha bwihuse',
    low: 'Ibyago bike',
    medium: 'Ibyago biciriritse',
    high: 'Ibyago byinshi',
    disclaimer: 'Iri ni isuzuma ry’ibanze rikorwa na AI, si icyemezo cya veterineri. Indwara zinyuranye zishobora kugira ibimenyetso bisa. Ntukoreshe imiti cyangwa ngo utange urugero rwawo utabanje kugisha inama veterineri.',
    emergency: 'Niba itungo rihumeka nabi cyane, ridashobora guhaguruka, rifite kuva amaraso menshi, rigaragaza ububabare bukabije cyangwa amatungo menshi apfa, hamagara veterineri ako kanya.',
    offline: 'Kugira ngo AI isuzume ibimenyetso n’ifoto, ukeneye internet. Ongera uhuze na internet hanyuma ugerageze.',
    required: 'Banza wohereze ifoto isobanutse y’itungo kugira ngo AI irisuzume.',
    failed: 'Isuzuma ntiryashoboye kurangira. Ongera ugerageze.',
    select: 'Hitamo...',
    animalName: 'Izina ryawe (si ngombwa)',
  },
  en: {
    eyebrow: 'AGROCARE · LIVESTOCK',
    title: 'Animal disease assessment',
    subtitle: 'Select the animal, describe its symptoms or upload a photo to receive preliminary guidance on the next steps.',
    animal: 'Animal type',
    species: ['Cattle', 'Goat', 'Sheep', 'Pig', 'Chicken', 'Rabbit', 'Dog', 'Cat', 'Duck', 'Turkey', 'Fish', 'Other animal'],
    age: 'Age (years or months)',
    district: 'District',
    symptoms: 'Observed symptoms',
    symptomsList: ['Loss of appetite or drinking', 'Fever', 'Diarrhea or vomiting', 'Coughing or difficulty breathing', 'Swelling', 'Limping or difficulty walking', 'Bleeding or wounds', 'Reduced milk or production', 'Sudden animal deaths', 'Other symptoms'],
    duration: 'How long has this been happening?',
    durationPlaceholder: 'Example: 2 days',
    photo: 'Animal photo (required)',
    upload: 'Upload photo',
    analyze: 'Assess symptoms',
    analyzing: 'Assessing...',
    result: 'Preliminary assessment',
    possible: 'Possible condition',
    summary: 'Summary',
    causes: 'Possible causes',
    actions: 'What to do now',
    vet: 'Discuss with a veterinarian',
    prevention: 'Prevention',
    warning: 'Warning signs requiring urgent help',
    low: 'Low concern',
    medium: 'Moderate concern',
    high: 'High concern',
    disclaimer: 'This is an AI-generated preliminary assessment, not a veterinary diagnosis. Different diseases can have similar symptoms. Do not give medicines or choose doses without advice from a qualified veterinarian.',
    emergency: 'If the animal has severe breathing difficulty, cannot stand, has heavy bleeding, severe pain, or several animals are dying, contact a veterinarian immediately.',
    offline: 'Internet is required for AI assessment of symptoms and photos. Reconnect and try again.',
    required: 'Upload a clear animal photo before starting the AI assessment.',
    failed: 'The assessment could not be completed. Please try again.',
    select: 'Select...',
    animalName: 'Your name (optional)',
  },
  fr: {
    eyebrow: 'AGROCARE · ÉLEVAGE',
    title: 'Évaluation des maladies animales',
    subtitle: 'Choisissez l’animal, décrivez les symptômes ou ajoutez une photo pour recevoir des conseils préliminaires.',
    animal: 'Type d’animal',
    species: ['Bovin', 'Chèvre', 'Mouton', 'Porc', 'Poulet', 'Lapin', 'Chien', 'Chat', 'Canard', 'Dinde', 'Poisson', 'Autre animal'],
    age: 'Âge (années ou mois)',
    district: 'District',
    symptoms: 'Symptômes observés',
    symptomsList: ['Perte d’appétit ou de boisson', 'Fièvre', 'Diarrhée ou vomissements', 'Toux ou difficulté respiratoire', 'Gonflement', 'Boiterie ou difficulté à marcher', 'Saignement ou plaies', 'Baisse du lait ou de la production', 'Mort soudaine d’animaux', 'Autres symptômes'],
    duration: 'Depuis combien de temps ?',
    durationPlaceholder: 'Exemple : 2 jours',
    photo: 'Photo de l’animal (obligatoire)',
    upload: 'Ajouter une photo',
    analyze: 'Évaluer les symptômes',
    analyzing: 'Évaluation en cours...',
    result: 'Évaluation préliminaire',
    possible: 'Affection possible',
    summary: 'Résumé',
    causes: 'Causes possibles',
    actions: 'Mesures immédiates',
    vet: 'À discuter avec un vétérinaire',
    prevention: 'Prévention',
    warning: 'Signes nécessitant une aide urgente',
    low: 'Risque faible',
    medium: 'Risque modéré',
    high: 'Risque élevé',
    disclaimer: 'Cette évaluation préliminaire est générée par IA et ne remplace pas un diagnostic vétérinaire. Ne donnez aucun médicament et ne choisissez aucune dose sans avis vétérinaire.',
    emergency: 'En cas de forte difficulté respiratoire, incapacité à se lever, saignement important, douleur intense ou décès de plusieurs animaux, contactez immédiatement un vétérinaire.',
    offline: 'Une connexion Internet est nécessaire pour évaluer les symptômes et les photos par IA.',
    required: 'Ajoutez une photo nette de l’animal avant de lancer l’analyse.',
    failed: 'L’évaluation a échoué. Veuillez réessayer.',
    select: 'Choisir...',
    animalName: 'Votre nom (facultatif)',
  },
} as const;

export function AnimalHealthView({ language, district, currentUserName, effectiveOffline }: AnimalHealthViewProps) {
  const t = COPY[language];
  const [speciesIndex, setSpeciesIndex] = useState(0);
  const [age, setAge] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [duration, setDuration] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoMime, setPhotoMime] = useState('image/jpeg');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnimalDiagnosis | null>(null);

  const toggleSymptom = (symptom: string) => {
    setSymptoms((current) => current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom]);
    setError('');
  };

  const handlePhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(language === 'rw' ? 'Hitamo ifoto gusa.' : 'Please select an image file.');
      return;
    }
    try {
      const compressed = await compressImageForLowBandwidth(file, false);
      setPhoto(compressed.dataUrl);
      setPhotoMime(compressed.mimeType);
      setError('');
    } catch {
      setError(language === 'rw' ? 'Ifoto ntiyashoboye gufunguka.' : 'Could not process the photo.');
    }
  };

  const assess = async () => {
    if (!photo) {
      setError(t.required);
      return;
    }
    if (effectiveOffline) {
      setError(t.offline);
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/animal-diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          species: t.species[speciesIndex],
          age,
          symptoms,
          duration,
          district,
          language,
          imageBase64: photo,
          imageMimeType: photoMime,
          farmerName: currentUserName || '',
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : t.failed;
        throw new Error(message);
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error(t.failed);
      }
      const raw = data as Record<string, unknown>;
      const toText = (value: unknown, fallback = '') => typeof value === 'string' ? value : fallback;
      const toList = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
      const rawDetection = raw.animalImageDetection && typeof raw.animalImageDetection === 'object'
        ? raw.animalImageDetection as Record<string, unknown>
        : {};
      const detections = Array.isArray(rawDetection.detections)
        ? rawDetection.detections.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item)).map((item) => ({
            label: toText(item.label, 'Animal detected'),
            score: Math.max(0, Math.min(1, Number(item.score) || 0)),
            ...(typeof item.family === 'string' ? { family: item.family } : {}),
            ...(typeof item.species === 'string' ? { species: item.species } : {}),
          }))
        : [];
      const rawIntel = raw.outbreakIntel && typeof raw.outbreakIntel === 'object' && !Array.isArray(raw.outbreakIntel)
        ? raw.outbreakIntel as Record<string, unknown>
        : null;
      const intelStatus = rawIntel?.status;
      const outbreakEvents = rawIntel && Array.isArray(rawIntel.events)
        ? rawIntel.events
            .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
            .map((item) => ({
              title: toText(item.title).slice(0, 220),
              url: toText(item.url),
              publishedAt: toText(item.publishedAt).slice(0, 40),
              source: toText(item.source).slice(0, 60),
              diseases: toList(item.diseases).slice(0, 4),
              places: toList(item.places).slice(0, 4),
            }))
            .filter((event) => event.title && /^https:\/\/[^\s"'<>]{5,400}$/.test(event.url))
        : [];
      const normalized: AnimalDiagnosis = {
        possibleDisease: toText(raw.possibleDisease, language === 'rw' ? 'Ntihabonetse izina ry’indwara' : 'No condition identified'),
        confidencePct: Math.max(0, Math.min(100, Number(raw.confidencePct) || 0)),
        urgency: raw.urgency === 'low' || raw.urgency === 'high' ? raw.urgency : 'medium',
        summary: toText(raw.summary, ''),
        possibleCauses: toList(raw.possibleCauses),
        immediateActions: toList(raw.immediateActions),
        veterinaryCare: toList(raw.veterinaryCare),
        prevention: toList(raw.prevention),
        warningSigns: toList(raw.warningSigns),
        animalImageDetection: {
          status: rawDetection.status === 'used' || rawDetection.status === 'not_configured' || rawDetection.status === 'unavailable'
            ? rawDetection.status
            : 'no_image',
          detections,
        },
        referenceSources: Array.isArray(raw.referenceSources)
          ? raw.referenceSources.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
              .filter((item) => typeof item.provider === 'string' && typeof item.name === 'string' && typeof item.url === 'string' && /^https:\/\//.test(item.url))
              .map((item) => ({
                provider: String(item.provider),
                name: String(item.name),
                url: String(item.url),
                scope: typeof item.scope === 'string' ? item.scope : '',
                status: typeof item.status === 'string' ? item.status : 'reference_link_only',
              }))
          : [],
        verificationStatus: raw.verificationStatus === 'partial' || raw.verificationStatus === 'conflicting' || raw.verificationStatus === 'insufficient'
          ? raw.verificationStatus
          : undefined,
        agreementSummary: toText(raw.agreementSummary, ''),
        differentials: Array.isArray(raw.differentials)
          ? raw.differentials
              .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
              .slice(0, 4)
              .map((item) => ({
                condition: toText(item.condition, 'Unknown condition').slice(0, 160),
                likelihoodPct: Math.max(0, Math.min(100, Number(item.likelihoodPct) || 0)),
                supportingEvidence: toText(item.supportingEvidence).slice(0, 500),
                contradictingEvidence: toText(item.contradictingEvidence).slice(0, 500),
                recommendedNextCheck: toText(item.recommendedNextCheck).slice(0, 400),
              }))
          : [],
        outbreakIntel: intelStatus === 'live' || intelStatus === 'stale' || intelStatus === 'no_match' || intelStatus === 'unavailable' || intelStatus === 'disabled'
          ? {
              status: intelStatus,
              fetchedAt: toText(rawIntel?.fetchedAt),
              newestPublishedAt: typeof rawIntel?.newestPublishedAt === 'string' ? rawIntel.newestPublishedAt : null,
              windowDays: Number(rawIntel?.windowDays) || 0,
              note: toText(rawIntel?.note),
              events: outbreakEvents,
            }
          : undefined,
      };
      setResult(normalized);
    } catch {
      setError(t.failed);
    } finally {
      setLoading(false);
    }
  };

  const urgencyLabel = result?.urgency === 'high' ? t.high : result?.urgency === 'low' ? t.low : t.medium;

  return (
    <section aria-labelledby="animal-health-heading" className="space-y-6">
      <div className="space-y-2.5">
        <p className="text-xs font-medium tracking-wide uppercase text-[#4C5A67]">{t.eyebrow}</p>
        <h1 id="animal-health-heading" className="max-w-2xl text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">{t.title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#4C5A67] sm:text-base">{t.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] sm:p-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium text-[#0F172A]">
            {t.animal}
            <select value={speciesIndex} onChange={(e) => setSpeciesIndex(Number(e.target.value))} className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-base">
              {t.species.map((species, index) => <option key={species} value={index}>{species}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium text-[#0F172A]">
            {t.age}
            <input value={age} onChange={(e) => setAge(e.target.value)} placeholder="Urugero: amezi 8 / 2 years" className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-base" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-[#0F172A]">
            {t.district}
            <input value={district} readOnly className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-base text-[#64748B]" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-[#0F172A]">
            {t.duration}
            <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder={t.durationPlaceholder} className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-base" />
          </label>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[#0F172A]">{t.symptoms}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {t.symptomsList.map((symptom) => {
              const checked = symptoms.includes(symptom);
              return (
                <label key={symptom} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${checked ? 'border-[#00549E] bg-[#EEF4FB] text-[#00549E]' : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleSymptom(symptom)} className="h-4 w-4 accent-[#00549E]" />
                  <span>{symptom}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-base font-semibold text-[#0F172A]">{t.photo}</h2>
          <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#94A3B8] bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#00549E] hover:bg-[#EEF4FB]">
            <Camera className="h-5 w-5" />
            {t.upload}
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={handlePhoto} className="sr-only" />
          </label>
          {photo && <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3"><img src={photo} alt="Animal uploaded" className="h-20 w-20 rounded-lg object-cover" /><span className="text-sm text-[#15803D]">Photo attached</span><button type="button" onClick={() => setPhoto('')} className="ml-auto text-sm text-[#B91C1C]">Remove</button></div>}
          {!photo && <p className="text-xs text-[#B45309]">{language === 'rw' ? 'Ifoto irakenewe mbere yo gusuzuma.' : language === 'fr' ? 'Une photo est obligatoire avant l’analyse.' : 'A photo is required before assessment.'}</p>}
        </div>

        {error && <p role="alert" className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#B91C1C]">{error}</p>}

        <button type="button" onClick={assess} disabled={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00549E] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#00427D] disabled:opacity-60 sm:w-auto">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
          {loading ? t.analyzing : t.analyze}
        </button>
      </div>

      {result && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-[#15803D]" /><h2 className="text-lg font-semibold text-[#0F172A]">{t.result}</h2></div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${result.urgency === 'high' ? 'bg-[#FEE2E2] text-[#B91C1C]' : result.urgency === 'low' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>{urgencyLabel}</span>
          </div>
          <div className="rounded-xl bg-[#EEF4FB] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4C5A67]">{t.possible}</p>
            <p className="mt-1 text-lg font-bold text-[#00549E]">{result.possibleDisease}</p>
            <p className="mt-1 text-sm text-[#334155]">{result.summary}</p>
            <p className="mt-2 text-xs text-[#64748B]">{result.confidencePct}% preliminary AI confidence</p>
          </div>
          {result.verificationStatus ? (
            <div className={`rounded-xl border p-4 ${
              result.verificationStatus === 'partial' ? 'border-[#CBD5E1] bg-[#F8FAFC]' : result.verificationStatus === 'conflicting' ? 'border-[#FCD34D] bg-[#FFFBEB]' : 'border-[#FECACA] bg-[#FEF2F2]'
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <ShieldCheck className="h-4 w-4 text-[#00549E]" />
                  {language === 'rw' ? 'Ubwumvikane bw\'ibisubizo' : language === 'fr' ? 'Accord des preuves' : 'Evidence agreement'}
                </h3>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  result.verificationStatus === 'partial' ? 'bg-[#EEF4FB] text-[#00549E]' : result.verificationStatus === 'conflicting' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#FEE2E2] text-[#B91C1C]'
                }`}>
                  {result.verificationStatus === 'partial'
                    ? (language === 'rw' ? 'Bihamye gake' : language === 'fr' ? 'Accord partiel' : 'Partly supported')
                    : result.verificationStatus === 'conflicting'
                    ? (language === 'rw' ? 'Birahanganye' : language === 'fr' ? 'Sources contradictoires' : 'Evidence conflicts')
                    : (language === 'rw' ? 'Amakuru ntahagije' : language === 'fr' ? 'Preuves insuffisantes' : 'Not enough evidence')}
                </span>
              </div>
              {result.agreementSummary ? <p className="mt-2 text-sm leading-relaxed text-[#334155]">{result.agreementSummary}</p> : null}
              <p className="mt-2 text-xs text-[#64748B]">
                {language === 'rw'
                  ? 'Isuzuma rya mbere ry\'ifoto rimenya itungo gusa, ntirimenya indwara. Bityo ibisubizo ntibishobora kwemezwa n\'amasoko abiri.'
                  : language === 'fr'
                  ? 'Le premier contrôle photo identifie l\'animal seulement, pas la maladie. Aucun accord entre deux diagnostics n\'est possible.'
                  : 'The first image check identifies the animal only, not the disease, so no two-source diagnosis agreement is possible.'}
              </p>
            </div>
          ) : null}
          {result.referenceSources?.length ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">{language === 'rw' ? 'Amakuru yizewe ku ndwara z’amatungo' : language === 'fr' ? 'Sources officielles sur les maladies animales' : 'Official animal-health references'}</h3>
              <p className="mt-1 text-xs text-[#64748B]">{language === 'rw' ? 'Aya ni amakuru y\'indwara n\'ibyorezo; ntabwo ari isuzuma ry\'itungo ryawe.' : language === 'fr' ? 'Ces ressources concernent les maladies et les foyers; elles ne diagnostiquent pas votre animal.' : 'These are disease and outbreak reference resources; they do not diagnose your animal.'}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {result.referenceSources.map((source) => (
                  <li key={source.provider}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#00549E] underline underline-offset-2">{source.name}</a>
                    <p className="mt-0.5 text-xs text-[#64748B]">{source.scope}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {result.outbreakIntel ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <AlertTriangle className="h-4 w-4 text-[#00549E]" />
                  {language === 'rw' ? 'Ibyegeranyo by\'ibyorezo by\'amatungo' : language === 'fr' ? 'Rapports de foyers animaux' : 'Livestock outbreak reports'}
                </h3>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${result.outbreakIntel.status === 'live' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>
                  {result.outbreakIntel.status === 'live'
                    ? (language === 'rw' ? 'Bishya' : language === 'fr' ? 'À jour' : 'Current')
                    : result.outbreakIntel.status === 'stale'
                    ? (language === 'rw' ? 'Bya kera' : language === 'fr' ? 'Anciens' : 'Stale')
                    : result.outbreakIntel.status === 'no_match'
                    ? (language === 'rw' ? 'Ntabihariye u Rwanda' : language === 'fr' ? 'Aucun rapport pertinent' : 'No matching reports')
                    : (language === 'rw' ? 'Ntibibonetse' : language === 'fr' ? 'Indisponibles' : 'Unavailable')}
                </span>
              </div>
              {result.outbreakIntel.events.length ? (
                <ul className="mt-3 space-y-2.5">
                  {result.outbreakIntel.events.slice(0, 4).map((event) => (
                    <li key={event.url}>
                      <a href={event.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#00549E] underline underline-offset-2">{event.title}</a>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {[event.places.join(', '), event.diseases.join(', '), event.publishedAt.slice(0, 10), event.source].filter(Boolean).join(' · ')}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-[#64748B]">{result.outbreakIntel.note}</p>
              )}
              <p className="mt-2 text-xs text-[#64748B]">
                {language === 'rw'
                  ? 'Ibi ni ibinyamakuru by\'ibyorezo; si gihamya y\'uko indwara iri mu tuno twawe. Gereranya n\'aho utuye maze uhamagare veterineri.'
                  : language === 'fr'
                  ? 'Il s\'agit de rapports médiatiques, non d\'une confirmation dans votre troupeau. Vérifiez auprès d\'un vétérinaire.'
                  : 'These are reported outbreak news items, not confirmation of disease in your own animals. Check with a veterinarian for your area.'}
              </p>
            </div>
          ) : null}
          {result.animalImageDetection?.detections?.length ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">{language === 'rw' ? 'AnimalDetect · Ibyagaragaye ku ifoto' : language === 'fr' ? 'AnimalDetect · Détection sur la photo' : 'AnimalDetect · Image detections'}</h3>
              <p className="mt-1 text-xs text-[#64748B]">{language === 'rw' ? 'Isuzuma ry\'ifoto rimenya inyamaswa iri mu ifoto gusa; ntisuzuma indwara.' : language === 'fr' ? 'La vérification photo identifie l\'animal sur l\'image, pas la maladie.' : 'The photo check identifies the animal in the image; it does not diagnose disease.'}</p>
              <ul className="mt-2 space-y-1 text-sm text-[#334155]">
                {result.animalImageDetection.detections.map((item, index) => (
                  <li key={item.label + index} className="flex flex-wrap justify-between gap-2">
                    <span>{item.label}{item.species ? ' · ' + item.species : ''}</span>
                    <span className="font-semibold tabular-nums">{Math.round(item.score * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {result.differentials?.length ? (
            <div className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {language === 'rw' ? 'Uko isuzuma ryateye intambwe' : language === 'fr' ? 'Comment le diagnostic a été établi' : 'How the assessment was reached'}
              </h3>
              <p className="text-xs text-[#64748B]">
                {language === 'rw' ? 'Ibisobanuro byose byari bishoboka, uko byagenwe n’ibibihakanira.' : language === 'fr' ? 'Toutes les explications possibles, classées avec les arguments pour et contre.' : 'Every explanation that fit, ranked with the evidence for and against each.'}
              </p>
              <ol className="space-y-2.5">
                {result.differentials.map((item, index) => (
                  <li key={index} className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0F172A]"><span className="mr-1.5 text-[#64748B] tabular-nums">{index + 1}.</span>{item.condition}</span>
                      <span className="text-xs font-semibold text-[#4EA685] tabular-nums">{item.likelihoodPct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div className="h-full rounded-full bg-[#4EA685]" style={{ width: `${Math.max(2, Math.min(100, item.likelihoodPct))}%` }} />
                    </div>
                    <dl className="mt-2 space-y-1 text-xs leading-relaxed">
                      {item.supportingEvidence ? <div><dt className="inline font-semibold text-[#166534]">{language === 'rw' ? 'Ibibishyigikira' : language === 'fr' ? 'Arguments pour' : 'Supporting findings'}: </dt><dd className="inline text-[#334155]">{item.supportingEvidence}</dd></div> : null}
                      {item.contradictingEvidence ? <div><dt className="inline font-semibold text-[#B45309]">{language === 'rw' ? 'Ibibitera gushidikanya' : language === 'fr' ? 'Arguments contre' : 'Findings against'}: </dt><dd className="inline text-[#334155]">{item.contradictingEvidence}</dd></div> : null}
                      {item.recommendedNextCheck ? <div><dt className="inline font-semibold text-[#00549E]">{language === 'rw' ? 'Igisubizo gikurikira' : language === 'fr' ? 'Vérification suivante' : 'Next check'}: </dt><dd className="inline text-[#334155]">{item.recommendedNextCheck}</dd></div> : null}
                    </dl>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          {[
            { title: t.causes, items: result.possibleCauses, icon: Activity },
            { title: t.actions, items: result.immediateActions, icon: HeartPulse },
            { title: t.vet, items: result.veterinaryCare, icon: ShieldAlert },
            { title: t.prevention, items: result.prevention, icon: CheckCircle2 },
            { title: t.warning, items: result.warningSigns, icon: AlertTriangle },
          ].map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]"><group.icon className="h-4 w-4 text-[#00549E]" />{group.title}</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#475569]">{group.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      )}

      {result && (
        <AiFollowUpChat
          language={language}
          contextType="animal"
          offline={effectiveOffline}
          caseSummary={{
            species: t.species[speciesIndex],
            district,
            possibleDisease: result.possibleDisease,
            urgency: result.urgency,
            confidencePct: result.confidencePct,
            verificationStatus: result.verificationStatus,
            summary: result.summary,
            agreementSummary: result.agreementSummary,
          }}
        />
      )}

      <div className="space-y-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm leading-relaxed text-[#92400E]">
        <p className="font-semibold">{t.disclaimer}</p>
        <p>{t.emergency}</p>
      </div>
    </section>
  );
}
