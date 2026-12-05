'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, Search, ShieldAlert, Stethoscope, Wheat, PawPrint, Pill, ShieldCheck } from 'lucide-react';
import { DISEASE_LIBRARY, type DiseaseRecord } from '@/lib/disease-library';

type Filter = 'all' | 'crop' | 'livestock';

const urgencyLabel: Record<DiseaseRecord['urgency'], string> = {
  routine: 'Gucunga bisanzwe',
  urgent: 'Vugana n’inzobere vuba',
  report: 'Menyesha inzego zibishinzwe',
};

export function DiseaseLibrary() {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(DISEASE_LIBRARY[0]?.id ?? null);

  const records = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return DISEASE_LIBRARY.filter(item => (filter === 'all' || item.category === filter) &&
      (!term || [item.name, item.scientificName, item.hosts, item.signs, item.medicines].some(value => value?.toLocaleLowerCase().includes(term))));
  }, [filter, query]);

  const cropCount = DISEASE_LIBRARY.filter(x => x.category === 'crop').length;
  const animalCount = DISEASE_LIBRARY.filter(x => x.category === 'livestock').length;

  return <main className="mx-auto min-h-screen max-w-6xl space-y-6 bg-slate-50 px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <a href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4"/>Subira kuri Admin</a>
        <p className="mt-4 text-xs font-bold tracking-[0.16em] text-blue-700">AGROCARE · KNOWLEDGE BASE</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Indwara n’imiti ikoreshwa</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Ububiko bw’amakuru y’indwara z’ibihingwa n’amatungo, ibimenyetso, uburyo bwo kuzirinda n’ubuvuzi bushingiye ku masoko yizewe.</p>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"><BookOpen className="h-4 w-4 text-blue-700"/>Amakuru afite amasoko</div>
    </header>

    <section className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Indwara zose</p><p className="mt-1 text-3xl font-bold text-slate-950">{DISEASE_LIBRARY.length}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm text-slate-500"><Wheat className="h-4 w-4 text-emerald-700"/>Ibihingwa</div><p className="mt-1 text-3xl font-bold text-slate-950">{cropCount}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm text-slate-500"><PawPrint className="h-4 w-4 text-amber-700"/>Amatungo</div><p className="mt-1 text-3xl font-bold text-slate-950">{animalCount}</p></div>
    </section>

    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Shakisha indwara, igihingwa, itungo cyangwa umuti..." className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></div>
      <div className="flex flex-wrap gap-2">
        {([{id:'all',label:'Zose'},{id:'crop',label:'Ibihingwa'},{id:'livestock',label:'Amatungo'}] as const).map(item=><button key={item.id} onClick={()=>setFilter(item.id)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${filter===item.id?'bg-blue-700 text-white':'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{item.label}</button>)}
      </div>
    </section>

    <div className="space-y-3">
      {records.map(item => {
        const isOpen = expanded === item.id;
        return <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <button onClick={()=>setExpanded(isOpen?null:item.id)} aria-expanded={isOpen} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
            <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.category==='crop'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-800'}`}>{item.category==='crop'?<Wheat className="h-5 w-5"/>:<PawPrint className="h-5 w-5"/>}</span>
            <span className="min-w-0 flex-1"><span className="block font-bold text-slate-950">{item.name}</span><span className="mt-1 block text-xs text-slate-500">{item.scientificName} · {item.hosts}</span><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.urgency==='report'?'bg-red-50 text-red-700':item.urgency==='urgent'?'bg-amber-50 text-amber-800':'bg-slate-100 text-slate-600'}`}>{urgencyLabel[item.urgency]}</span></span>
            <span className="pt-1 text-xs font-semibold text-blue-700">{isOpen?'Funga':'Reba'}</span>
          </button>
          {isOpen && <div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
            <div className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Stethoscope className="h-4 w-4 text-blue-700"/>Ibimenyetso</h3><p className="text-sm leading-6 text-slate-600">{item.signs}</p></div>
            <div className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><ShieldCheck className="h-4 w-4 text-emerald-700"/>Uko igenzurwa / uko ivurwa</h3><p className="text-sm leading-6 text-slate-600">{item.management}</p></div>
            <div className="space-y-2 rounded-xl bg-blue-50/70 p-3"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Pill className="h-4 w-4 text-blue-700"/>Imiti n’ubuvuzi</h3><p className="text-sm leading-6 text-slate-700">{item.medicines}</p></div>
            <div className="space-y-2 rounded-xl bg-emerald-50/70 p-3"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><ShieldAlert className="h-4 w-4 text-emerald-700"/>Uko birindwa</h3><p className="text-sm leading-6 text-slate-700">{item.prevention}</p></div>
            <div className="sm:col-span-2"><h3 className="mb-2 text-sm font-bold text-slate-900">Amasoko y’ubushakashatsi</h3><div className="flex flex-wrap gap-x-4 gap-y-2">{item.source.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 underline underline-offset-2">{source.label}<ExternalLink className="h-3 w-3"/></a>)}</div><p className="mt-2 text-[11px] text-slate-400">Iheruka kuvugururwa: {item.updated}</p></div>
          </div>}
        </article>;
      })}
      {records.length===0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Nta ndwara ibonetse. Gerageza irindi jambo.</div>}
    </div>

    <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
      <strong>Icyitonderwa cy’umutekano:</strong> Aya makuru ni ayo gufasha mu kumenya indwara no gutegura kugisha inama inzobere; ntabwo asimbura isuzuma rya agronome cyangwa veterineri. Ntutange umuti, dose, inshinge, antibiyotike cyangwa imiti yica udukoko utabanje kugisha inama inzobere. Ku matungo atanga amata cyangwa inyama, hitabwa ku gihe cyo gutegereza mbere yo gukoresha umusaruro (withdrawal period). Ku ndwara zishobora gukwirakwira vuba, tandukanya amatungo/ibihingwa bikekwa kandi umenyeshe inzego zibishinzwe.
    </aside>
  </main>;
}
