'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Search, ShieldAlert, Stethoscope, Wheat, PawPrint, Pill, ShieldCheck, Plus, Trash2, RefreshCw } from 'lucide-react';

type Disease = {
  id: string; category: 'crop' | 'livestock'; name: string; scientificName?: string | null;
  hosts: string; signs: string; management: string; medicines: string; prevention: string;
  urgency: 'routine' | 'urgent' | 'report'; source: {label:string;url:string}[]; updated: string;
};
type Filter = 'all' | 'crop' | 'livestock';
const emptyForm = { category:'crop', name:'', scientificName:'', hosts:'', signs:'', management:'', medicines:'', prevention:'', urgency:'routine', sourceLabel:'', sourceUrl:'' };

const urgencyLabel = { routine:'Gucunga bisanzwe', urgent:'Vugana n’inzobere vuba', report:'Menyesha inzego zibishinzwe' };

export function DiseaseLibrary() {
  const [diseases,setDiseases] = useState<Disease[]>([]);
  const [filter,setFilter] = useState<Filter>('all');
  const [search,setSearch] = useState('');
  const [expanded,setExpanded] = useState<string|null>(null);
  const [showForm,setShowForm] = useState(false);
  const [form,setForm] = useState(emptyForm);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/disease-library',{cache:'no-store'});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ntibishobotse gufungura ububiko.');
      setDiseases(data.diseases || []);
    } catch(e) { setError(e instanceof Error ? e.message : 'Habaye ikibazo.'); }
    finally { setLoading(false); }
  },[]);
  useEffect(() => {
    let cancelled = false;
    async function initialLoad() {
      try {
        const response = await fetch('/api/admin/disease-library', { cache: 'no-store' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Ntibishobotse gufungura ububiko.');
        if (!cancelled) setDiseases(data.diseases || []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Habaye ikibazo.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void initialLoad();
    return () => { cancelled = true; };
  }, []);

  const records = useMemo(()=>{
    const term=search.trim().toLocaleLowerCase();
    return diseases.filter(item=>(filter==='all'||item.category===filter) &&
      (!term||[item.name,item.scientificName,item.hosts,item.signs,item.medicines].some(v=>v?.toLocaleLowerCase().includes(term))));
  },[diseases,filter,search]);

  async function saveDisease(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const response=await fetch('/api/admin/disease-library',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        category:form.category,name:form.name,scientificName:form.scientificName,hosts:form.hosts,signs:form.signs,
        management:form.management,medicines:form.medicines,prevention:form.prevention,urgency:form.urgency,
        source:[{label:form.sourceLabel,url:form.sourceUrl}]
      })});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'Ntibyabashije kubikwa.');
      setForm(emptyForm); setShowForm(false); setNotice('Indwara yongewe mu bubiko neza.'); await load();
    } catch(e) { setError(e instanceof Error?e.message:'Habaye ikibazo mu kubika.'); }
    finally { setSaving(false); }
  }

  async function deleteDisease(item:Disease) {
    if(!item.id.startsWith('admin-')) { setError('Indwara z’ibanze z’ubushakashatsi ntizisibwa hano.'); return; }
    if(!window.confirm(`Urashaka gusiba ${item.name}?`)) return;
    setError(''); setNotice('');
    try {
      const response=await fetch(`/api/admin/disease-library?id=${encodeURIComponent(item.id)}`,{method:'DELETE'});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'Ntibyashobotse gusiba.');
      setDiseases(current=>current.filter(x=>x.id!==item.id)); setNotice('Indwara yasibwe.');
    } catch(e) { setError(e instanceof Error?e.message:'Habaye ikibazo.'); }
  }

  const cropCount=diseases.filter(x=>x.category==='crop').length;
  const animalCount=diseases.filter(x=>x.category==='livestock').length;
  const inputClass='w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  const labelClass='mb-1.5 block text-xs font-semibold text-slate-700';

  return <main className="mx-auto min-h-screen max-w-6xl space-y-6 bg-slate-50 px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><a href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4"/>Subira kuri Admin</a>
        <p className="mt-4 text-xs font-bold tracking-[0.16em] text-blue-700">AGROCARE · KNOWLEDGE BASE</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Indwara n’imiti ikoreshwa</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Ububiko bw’amakuru y’indwara z’ibihingwa n’amatungo, ibimenyetso, uburyo bwo kuzirinda n’ubuvuzi bushingiye ku masoko yizewe.</p>
      </div>
      <button onClick={()=>{setShowForm(v=>!v);setError('');}} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800"><Plus className="h-4 w-4"/>{showForm?'Funga ifishi':'Ongeramo indwara'}</button>
    </header>

    {error&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
    {notice&&<div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>}

    {showForm&&<form onSubmit={saveDisease} className="space-y-4 rounded-2xl border border-blue-200 bg-white p-4 sm:p-6">
      <div><h2 className="text-lg font-bold text-slate-950">Kwandika indwara nshya</h2><p className="mt-1 text-xs text-slate-500">Andika amakuru yemejwe n’ubushakashatsi. Ugomba kongeraho nibura isoko rimwe rya HTTPS.</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className={labelClass}>Icyiciro</span><select className={inputClass} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="crop">Ibihingwa</option><option value="livestock">Amatungo</option></select></label>
        <label><span className={labelClass}>Urwego rwihutirwa</span><select className={inputClass} value={form.urgency} onChange={e=>setForm({...form,urgency:e.target.value})}><option value="routine">Gucunga bisanzwe</option><option value="urgent">Vugana n’inzobere vuba</option><option value="report">Menyesha inzego zibishinzwe</option></select></label>
        <label><span className={labelClass}>Izina ry’indwara *</span><input required maxLength={220} className={inputClass} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
        <label><span className={labelClass}>Izina rya siyansi</span><input className={inputClass} value={form.scientificName} onChange={e=>setForm({...form,scientificName:e.target.value})}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Igihingwa cyangwa itungo yibasira *</span><input required className={inputClass} value={form.hosts} onChange={e=>setForm({...form,hosts:e.target.value})}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Ibimenyetso *</span><textarea required rows={3} className={inputClass} value={form.signs} onChange={e=>setForm({...form,signs:e.target.value})}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Uko isuzumwa / icungwa *</span><textarea required rows={3} className={inputClass} value={form.management} onChange={e=>setForm({...form,management:e.target.value})}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Imiti n’ubuvuzi (andika n’imbibi z’umutekano) *</span><textarea required rows={3} className={inputClass} value={form.medicines} onChange={e=>setForm({...form,medicines:e.target.value})}/></label>
        <label className="sm:col-span-2"><span className={labelClass}>Uko birindwa *</span><textarea required rows={3} className={inputClass} value={form.prevention} onChange={e=>setForm({...form,prevention:e.target.value})}/></label>
        <label><span className={labelClass}>Izina ry’isoko *</span><input required className={inputClass} value={form.sourceLabel} onChange={e=>setForm({...form,sourceLabel:e.target.value})}/></label>
        <label><span className={labelClass}>URL y’isoko (HTTPS) *</span><input required type="url" pattern="https://.*" className={inputClass} value={form.sourceUrl} onChange={e=>setForm({...form,sourceUrl:e.target.value})}/></label>
      </div>
      <button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{saving?'Birabikwa...':'Bika indwara'}</button>
    </form>}

    <section className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">Indwara zose</p><p className="mt-1 text-3xl font-bold text-slate-950">{diseases.length}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm text-slate-500"><Wheat className="h-4 w-4 text-emerald-700"/>Ibihingwa</div><p className="mt-1 text-3xl font-bold text-slate-950">{cropCount}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm text-slate-500"><PawPrint className="h-4 w-4 text-amber-700"/>Amatungo</div><p className="mt-1 text-3xl font-bold text-slate-950">{animalCount}</p></div>
    </section>

    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Shakisha indwara, igihingwa, itungo cyangwa umuti..." className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></div>
      <div className="flex flex-wrap gap-2">{([{id:'all',label:'Zose'},{id:'crop',label:'Ibihingwa'},{id:'livestock',label:'Amatungo'}] as const).map(item=><button key={item.id} onClick={()=>setFilter(item.id)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${filter===item.id?'bg-blue-700 text-white':'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{item.label}</button>)}</div>
      <button onClick={()=>void load()} title="Refresh" className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50"><RefreshCw className={`h-4 w-4 ${loading?'animate-spin':''}`}/></button>
    </section>

    <div className="space-y-3">
      {loading&&<p className="py-8 text-center text-sm text-slate-500">Turimo gufungura ububiko...</p>}
      {!loading&&records.map(item=>{
        const isOpen=expanded===item.id;
        return <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <button onClick={()=>setExpanded(isOpen?null:item.id)} aria-expanded={isOpen} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
            <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.category==='crop'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-800'}`}>{item.category==='crop'?<Wheat className="h-5 w-5"/>:<PawPrint className="h-5 w-5"/>}</span>
            <span className="min-w-0 flex-1"><span className="block font-bold text-slate-950">{item.name}</span><span className="mt-1 block text-xs text-slate-500">{item.scientificName} · {item.hosts}</span><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.urgency==='report'?'bg-red-50 text-red-700':item.urgency==='urgent'?'bg-amber-50 text-amber-800':'bg-slate-100 text-slate-600'}`}>{urgencyLabel[item.urgency]}</span></span>
            <span className="pt-1 text-xs font-semibold text-blue-700">{isOpen?'Funga':'Reba'}</span>
          </button>
          {isOpen&&<div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
            <div className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Stethoscope className="h-4 w-4 text-blue-700"/>Ibimenyetso</h3><p className="text-sm leading-6 text-slate-600">{item.signs}</p></div>
            <div className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><ShieldCheck className="h-4 w-4 text-emerald-700"/>Uko igenzurwa / uko ivurwa</h3><p className="text-sm leading-6 text-slate-600">{item.management}</p></div>
            <div className="space-y-2 rounded-xl bg-blue-50/70 p-3"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Pill className="h-4 w-4 text-blue-700"/>Imiti n’ubuvuzi</h3><p className="text-sm leading-6 text-slate-700">{item.medicines}</p></div>
            <div className="space-y-2 rounded-xl bg-emerald-50/70 p-3"><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><ShieldAlert className="h-4 w-4 text-emerald-700"/>Uko birindwa</h3><p className="text-sm leading-6 text-slate-700">{item.prevention}</p></div>
            <div className="sm:col-span-2"><h3 className="mb-2 text-sm font-bold text-slate-900">Amasoko y’ubushakashatsi</h3><div className="flex flex-wrap gap-x-4 gap-y-2">{(Array.isArray(item.source)?item.source:[]).map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 underline underline-offset-2">{source.label}<ExternalLink className="h-3 w-3"/></a>)}</div><p className="mt-2 text-[11px] text-slate-400">Iheruka kuvugururwa: {item.updated}</p>
              {item.id.startsWith('admin-')&&<button onClick={()=>void deleteDisease(item)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5"/>Siba iyi nyandiko</button>}
            </div>
          </div>}
        </article>;
      })}
      {!loading&&records.length===0&&<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Nta ndwara ibonetse. Gerageza irindi jambo.</div>}
    </div>

    <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Icyitonderwa cy’umutekano:</strong> Aya makuru ni ayo gufasha mu kumenya indwara no gutegura kugisha inama inzobere; ntabwo asimbura isuzuma rya agronome cyangwa veterineri. Ntutange umuti, dose, inshinge, antibiyotike cyangwa imiti yica udukoko utabanje kugisha inama inzobere. Ku matungo atanga amata cyangwa inyama, hitabwa ku gihe cyo gutegereza mbere yo gukoresha umusaruro (withdrawal period). Ku ndwara zishobora gukwirakwira vuba, tandukanya amatungo/ibihingwa bikekwa kandi umenyeshe inzego zibishinzwe.</aside>
  </main>;
}
