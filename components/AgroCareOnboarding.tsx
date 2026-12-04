'use client';

/* eslint-disable react-hooks/set-state-in-effect -- dependent location lists are fetched when their parent selection changes. */

import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, MapPin, Sprout, LoaderCircle } from 'lucide-react';
import type { UserRole } from '@/lib/types';

type Place = { code: string; name: string; [key: string]: unknown };
type Props = { role: UserRole; initialDistrict: string; onComplete: () => void };

const farmerChallenges = [
  'Indwara n’udukoko twangiza imyaka',
  'Imihindagurikire y’ikirere n’amapfa',
  'Kubura amazi yo kuhira',
  'Kubura ubutaka buhagije',
  'Igiciro cy’ifumbire n’imiti',
  'Kubona imbuto nziza',
  'Kubona isoko n’ibiciro byiza',
  'Kubura ubumenyi n’amahugurwa',
];
const livestockChallenges = [
  'Indwara z’amatungo',
  'Kubona ibiryo by’amatungo',
  'Kubona amazi meza',
  'Kubona veterineri n’imiti',
  'Kubona amoko y’amatungo meza',
  'Ibiciro byo korora no kubaka ibiraro',
  'Kubona isoko ry’umusaruro',
  'Kubura ubumenyi n’amahugurwa',
];
const knowledgeOptions = [
  'Kumenya indwara z’ibihingwa n’amatungo',
  'Gusuzuma indwara hifashishijwe AI n’amafoto',
  'Kubona inama z’ubuhinzi n’ubworozi',
  'Kongera umusaruro',
  'Guhuza abahinzi n’aborozi n’inzobere',
  'Gukurikirana ibibazo no kubona ubufasha',
  'Sinari nzi AgroCare mbere',
];

export function AgroCareOnboarding({ role, initialDistrict, onComplete }: Props) {
  const isFarmer = role === 'farmer';
  const activity = isFarmer ? 'ubuhinzi' : 'ubworozi';
  const [districts, setDistricts] = useState<Place[]>([]);
  const [sectors, setSectors] = useState<Place[]>([]);
  const [cells, setCells] = useState<Place[]>([]);
  const [villages, setVillages] = useState<Place[]>([]);
  const [district, setDistrict] = useState('');
  const [sector, setSector] = useState('');
  const [cell, setCell] = useState('');
  const [village, setVillage] = useState('');
  const [startedYear, setStartedYear] = useState(String(new Date().getFullYear()));
  const [modern, setModern] = useState<boolean | null>(null);
  const [modernReason, setModernReason] = useState('');
  const [challenges, setChallenges] = useState<string[]>([]);
  const [otherChallenge, setOtherChallenge] = useState('');
  const [inputsAccessible, setInputsAccessible] = useState<boolean | null>(null);
  const [inputsReason, setInputsReason] = useState('');
  const [wantsAgroCare, setWantsAgroCare] = useState<boolean | null>(null);
  const [wantsReason, setWantsReason] = useState('');
  const [knowledge, setKnowledge] = useState<string[]>([]);
  const [loadingLevel, setLoadingLevel] = useState('');
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  const loadPlaces = useCallback(async (level: string, parent = ''): Promise<Place[]> => {
    setLoadingLevel(level);
    try {
      const url = '/api/locations?level=' + level + (parent ? '&parent=' + encodeURIComponent(parent) : '');
      const response = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ntibyashobotse kubona aho utuye.');
      return Array.isArray(data.items) ? data.items : [];
    } finally {
      setLoadingLevel('');
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadPlaces('district').then((items) => {
      if (!active) return;
      setDistricts(items);
      // Registration stores a district label; datasets may append "District"
      // or expose a slug. Normalize both forms before matching.
      const normalize = (value: string) => value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\b(district|akarere)\b/g, '')
        .replace(/[^a-z0-9]/g, '');
      if (initialDistrict.trim()) {
        const wantedDistrict = normalize(initialDistrict);
        const match = items.find((item) =>
          normalize(item.name) === wantedDistrict ||
          (typeof item.slug === 'string' && normalize(item.slug) === wantedDistrict)
        );
        if (match) setDistrict(match.code);
        else setError(`Akarere ka ${initialDistrict} ntikabonetse mu rutonde. Hitamo Akarere muri uru rutonde.`);
      }
    }).catch((e) => setError(e.message || 'Ntibyashobotse gufungura urutonde rw’uturere.'));
    return () => { active = false; };
  }, [initialDistrict, loadPlaces]);

  useEffect(() => {
    if (!district) { setSectors([]); setSector(''); return; }
    let active = true;
    setSector(''); setCell(''); setVillage(''); setCells([]); setVillages([]);
    loadPlaces('sector', district).then((items) => { if (active) setSectors(items); })
      .catch((e) => setError(e.message));
    return () => { active = false; };
  }, [district, loadPlaces]);

  useEffect(() => {
    if (!sector) { setCells([]); setCell(''); return; }
    let active = true;
    setCell(''); setVillage(''); setVillages([]);
    loadPlaces('cell', sector).then((items) => { if (active) setCells(items); })
      .catch((e) => setError(e.message));
    return () => { active = false; };
  }, [sector, loadPlaces]);

  useEffect(() => {
    if (!cell) { setVillages([]); setVillage(''); return; }
    let active = true;
    setVillage('');
    loadPlaces('village', cell).then((items) => { if (active) setVillages(items); })
      .catch((e) => setError(e.message));
    return () => { active = false; };
  }, [cell, loadPlaces]);

  const selectedDistrict = districts.find((item) => item.code === district);
  const selectedSector = sectors.find((item) => item.code === sector);
  const selectedCell = cells.find((item) => item.code === cell);
  const selectedVillage = villages.find((item) => item.code === village);

  const toggle = (list: string[], value: string, setter: (value: string[]) => void) =>
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const nextStep = () => {
    setError('');
    if (step === 0 && (!selectedDistrict || !selectedSector || !selectedCell || !selectedVillage)) {
      setError('Hitamo Akarere, Umurenge, Akagari n’Umudugudu mbere yo gukomeza.');
      return;
    }
    if (step === 1) {
      const year = Number(startedYear);
      if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear()) { setError('Andika umwaka nyawo watangiriyeho.'); return; }
      if (modern === null) { setError('Subiza niba ukoresha uburyo bugezweho.'); return; }
      if (modern === false && !modernReason.trim()) { setError('Sobanura impamvu udakoresha uburyo bugezweho.'); return; }
    }
    if (step === 2) {
      if (inputsAccessible === null) { setError('Subiza niba kubona inyongeramusaruro bikorohera.'); return; }
      if (inputsAccessible === false && !inputsReason.trim()) { setError('Sobanura impamvu kubona inyongeramusaruro bitakorohera.'); return; }
    }
    setStep((current) => Math.min(3, current + 1));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (step < 3) { nextStep(); return; }
    setError('');
    if (!selectedDistrict || !selectedSector || !selectedCell || !selectedVillage) {
      setError('Hitamo Akarere, Umurenge, Akagari n’Umudugudu.');
      return;
    }
    if (modern === null || inputsAccessible === null || wantsAgroCare === null) {
      setError('Subiza ibibazo byose bya Yego cyangwa Oya.');
      return;
    }
    if (modern === false && !modernReason.trim()) { setError('Sobanura impamvu udakoresha uburyo bugezweho.'); return; }
    if (inputsAccessible === false && !inputsReason.trim()) { setError('Sobanura impamvu kubona inyongeramusaruro bitakorohera.'); return; }
    if (wantsAgroCare === false && !wantsReason.trim()) { setError('Sobanura impamvu udashaka gukoresha AgroCare.'); return; }
    setSaving(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          district: selectedDistrict.name, districtCode: selectedDistrict.code,
          sector: selectedSector.name, sectorCode: selectedSector.code,
          cell: selectedCell.name, cellCode: selectedCell.code,
          village: selectedVillage.name, villageCode: selectedVillage.code,
          startedYear: Number(startedYear), modernPractices: modern,
          modernPracticesReason: modernReason, challenges, otherChallenge,
          inputsAccessible, inputsAccessReason: inputsReason,
          wantsAgroCare, wantsAgroCareReason: wantsReason, agroCareKnowledge: knowledge,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Amakuru ntiyabashije kubikwa.');
      onComplete();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Habaye ikibazo. Ongera ugerageze.');
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = 'mt-1.5 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 disabled:bg-[#F1F5F9]';
  const labelClass = 'block text-sm font-semibold text-[#0F172A]';
  const reasonClass = 'mt-2 min-h-20 w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm outline-none focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15';
  const yesNo = (value: boolean | null, setter: (v: boolean) => void) => (
    <div className="mt-2 grid grid-cols-2 gap-2">
      {[true, false].map((choice) => (
        <button key={String(choice)} type="button" onClick={() => setter(choice)}
          className={`min-h-11 rounded-xl border text-sm font-semibold transition ${value === choice ? 'border-[#00549E] bg-[#00549E] text-white' : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#00549E]'}`}>
          {choice ? 'Yego' : 'Oya'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#0F172A]/55 px-3 py-5 backdrop-blur-sm sm:px-5 sm:py-8">
      <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#DCE7F1] bg-white shadow-[0_24px_70px_rgba(15,23,42,0.28)]">
        <div className="bg-[#00549E] px-5 py-6 text-white sm:px-8" style={{ backgroundImage: 'radial-gradient(circle at 90% 0%, rgba(255,255,255,.16), transparent 42%), radial-gradient(circle at 5% 100%, rgba(21,128,61,.35), transparent 45%)' }}>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-white/90"><img src="/agrocare-logo(1).webp" alt="AgroCare" className="h-12 w-12 rounded-xl bg-white object-contain p-1 shadow-sm" /><span>AgroCare · Umwirondoro</span></div>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Tumenye neza ibikorwa byawe</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85">Turakubaza amakuru make kugira ngo inama za AgroCare zijyane n’aho ukorera n’ibyo ukora mu {activity}.</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold"><MapPin className="h-3.5 w-3.5" /> {isFarmer ? 'Umuhinzi' : 'Umworozi'} · Intambwe {step + 1} kuri 4</div>
          <div className="mt-3 h-1.5 max-w-sm overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-all" style={{ width: ((step + 1) / 4 * 100) + '%' }} /></div>
        </div>
        <form onSubmit={submit} className="space-y-6 px-5 py-6 sm:px-8">
          <section hidden={step !== 0}>
            <h3 className="text-base font-bold text-[#00549E]">1. Aho utuye n’aho ukorera</h3>
            <p className="mt-1 text-xs text-[#64748B]">Banza uhitemo Akarere, hanyuma uhitemo Umurenge, Akagari n’Umudugudu.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="onboarding-district">Akarere</label>
                <select id="onboarding-district" className={fieldClass} value={district} disabled={!districts.length} onChange={(e) => setDistrict(e.target.value)}>
                  <option value="">Hitamo Akarere</option>
                  {districts.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Umurenge</label><select className={fieldClass} value={sector} disabled={!district || !sectors.length} onChange={(e) => setSector(e.target.value)}><option value="">Hitamo Umurenge</option>{sectors.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div>
              <div><label className={labelClass}>Akagari</label><select className={fieldClass} value={cell} disabled={!sector || !cells.length} onChange={(e) => setCell(e.target.value)}><option value="">Hitamo Akagari</option>{cells.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div>
              <div className="sm:col-span-2"><label className={labelClass}>Umudugudu</label><select className={fieldClass} value={village} disabled={!cell || !villages.length} onChange={(e) => setVillage(e.target.value)}><option value="">Hitamo Umudugudu</option>{villages.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div>
            </div>
            {loadingLevel && <p className="mt-2 flex items-center gap-2 text-xs text-[#00549E]"><LoaderCircle className="h-3.5 w-3.5 animate-spin" /> Turimo kuzana urutonde rw’{loadingLevel}...</p>}
          </section>

          <section hidden={step !== 1} className="border-t border-[#E2E8F0] pt-5">
            <h3 className="text-base font-bold text-[#00549E]">2. Uburambe bwawe muri {activity}</h3>
            <label className={labelClass} htmlFor="started-year">Watangiye {activity} mu wuhe mwaka?</label>
            <input id="started-year" className={fieldClass} type="number" min="1900" max={new Date().getFullYear()} value={startedYear} onChange={(e) => setStartedYear(e.target.value)} placeholder="Urugero: 2018" />
            <div className="mt-4"><label className={labelClass}>Ese ukora {activity} kijyambere?</label>{yesNo(modern, setModern)}{modern === false && <textarea className={reasonClass} value={modernReason} onChange={(e) => setModernReason(e.target.value)} placeholder="Sobanura impamvu..." />}</div>
          </section>

          <section hidden={step !== 2} className="border-t border-[#E2E8F0] pt-5">
            <h3 className="text-base font-bold text-[#00549E]">3. Imbogamizi uhura na zo</h3>
            <p className="mt-1 text-sm text-[#475569]">Hitamo izikubangamiye zose.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {(isFarmer ? farmerChallenges : livestockChallenges).map((item) => <label key={item} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm text-[#334155] hover:border-[#00549E]"><input type="checkbox" className="h-4 w-4 accent-[#00549E]" checked={challenges.includes(item)} onChange={() => toggle(challenges, item, setChallenges)} />{item}</label>)}
            </div>
            <textarea className={reasonClass} value={otherChallenge} onChange={(e) => setOtherChallenge(e.target.value)} placeholder="Izindi mbogamizi (niba zihari)..." />
          </section>

          <section hidden={step !== 2} className="border-t border-[#E2E8F0] pt-5">
            <h3 className="text-base font-bold text-[#00549E]">4. Kubona inyongeramusaruro</h3>
            <p className="mt-1 text-sm text-[#475569]">{isFarmer ? 'Ese kubona ifumbire n’imiti y’ibihingwa birakorohera?' : 'Ese kubona ibiryo, imiti n’inkingo by’amatungo birakorohera?'}</p>
            {yesNo(inputsAccessible, setInputsAccessible)}
            {inputsAccessible === false && <textarea className={reasonClass} value={inputsReason} onChange={(e) => setInputsReason(e.target.value)} placeholder="Sobanura impamvu..." />}
          </section>

          <section hidden={step !== 3} className="border-t border-[#E2E8F0] pt-5">
            <h3 className="text-base font-bold text-[#00549E]">5. Gukoresha AgroCare</h3>
            <p className="mt-1 text-sm text-[#475569]">Ese ushaka gukoresha AgroCare mu {activity} bwawe?</p>
            {yesNo(wantsAgroCare, setWantsAgroCare)}
            {wantsAgroCare === false && <textarea className={reasonClass} value={wantsReason} onChange={(e) => setWantsReason(e.target.value)} placeholder="Sobanura impamvu..." />}
          </section>

          <section hidden={step !== 3} className="border-t border-[#E2E8F0] pt-5">
            <h3 className="text-base font-bold text-[#00549E]">6. Ese AgroCare uyiziho iki?</h3>
            <p className="mt-1 text-sm text-[#475569]">Hitamo ibyo uziho byose.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {knowledgeOptions.map((item) => <label key={item} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm text-[#334155] hover:border-[#00549E]"><input type="checkbox" className="h-4 w-4 accent-[#00549E]" checked={knowledge.includes(item)} onChange={() => toggle(knowledge, item, setKnowledge)} />{item}</label>)}
            </div>
          </section>

          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">{error}</p>}
          <div className="border-t border-[#E2E8F0] pt-5">
            <div className="flex gap-2">
              {step > 0 && <button type="button" onClick={() => { setError(''); setStep((current) => Math.max(0, current - 1)); }} disabled={saving} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-bold text-[#334155]">Subira inyuma</button>}
              {step < 3 ? (
                <button type="button" onClick={nextStep} disabled={saving || !!loadingLevel} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#00549E] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00427D] disabled:cursor-not-allowed disabled:opacity-60">Next <ChevronRight className="h-4 w-4" /></button>
              ) : (
                <button type="submit" disabled={saving || !!loadingLevel} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#00549E] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00427D] disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Turabika amakuru...</> : <>Bika amakuru maze ukomeze <ChevronRight className="h-4 w-4" /></>}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
