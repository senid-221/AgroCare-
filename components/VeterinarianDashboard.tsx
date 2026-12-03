'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, ClipboardList, Clock3, RefreshCw, Stethoscope, Save } from 'lucide-react';

type Payload = {
  summary: { total: string; urgent: string; today: string };
  cases: Array<{ id: string; species: string; age: string; district: string; duration: string; assessment: { possibleDisease?: string; urgency?: string; veterinarianReview?: { note?: string; status?: string; reviewer?: string } }; createdAt: string }>;
};

export function VeterinarianDashboard({ name }: { name: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/agrovet/veterinarian/overview', { credentials: 'same-origin', cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Veterinary data unavailable');
      setData(payload);
    } catch (e) { setError(e instanceof Error ? e.message : 'Request failed'); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    let active = true;
    fetch('/api/agrovet/veterinarian/overview', { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Veterinary data unavailable');
        if (active) setData(payload);
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Veterinary data unavailable'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const saveReview = async (caseId: string) => {
    const note = notes[caseId]?.trim() || '';
    if (note.length < 3) { setError('Andika nibura amagambo make asobanura isuzuma ryawe.'); return; }
    setSavingId(caseId); setError('');
    try {
      const response = await fetch(`/api/agrovet/veterinarian/cases/${caseId}/review`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ note, status: 'monitor' }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to save review');
      setNotes(previous => ({ ...previous, [caseId]: '' }));
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save review'); }
    finally { setSavingId(''); }
  };
  const cards = [
    { label: 'Amadosiye yose', value: data?.summary.total ?? '—', icon: ClipboardList },
    { label: 'Asaba ubufasha bwihuse', value: data?.summary.urgent ?? '—', icon: AlertTriangle },
    { label: 'Yinjiye uyu munsi', value: data?.summary.today ?? '—', icon: Clock3 },
  ];
  return <section className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm font-semibold text-sky-700">AGROVET · VETERINARIAN</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Veterinarian Dashboard</h1><p className="text-sm text-slate-600">Murakaza neza, {name}. Gukurikirana amadosiye y’amatungo n’ubuvuzi.</p></div>
      <button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"><RefreshCw className="h-4 w-4"/>Refresh</button>
    </header>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{cards.map(({label,value,icon:Icon}) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Icon className="h-5 w-5 text-sky-700"/><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900">{value}</p></article>)}</div>
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-4"><h2 className="font-bold text-slate-900">Amadosiye y’amatungo</h2><p className="text-xs text-slate-500">Isuzuma ry’ibanze n’ibimenyetso byanditswe muri database</p></div>
      {loading ? <p className="p-5 text-sm text-slate-500">Turimo kuzana amakuru...</p> : error ? <p role="alert" className="p-5 text-sm text-red-700">{error}</p> : data?.cases.length ? <div className="divide-y divide-slate-100">{data.cases.map(item => <div key={item.id} className="space-y-3 px-4 py-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="flex items-start gap-3"><Stethoscope className="mt-1 h-4 w-4 text-sky-700"/><div><p className="font-semibold text-slate-800">{item.species} · {item.assessment?.possibleDisease || 'Isuzuma rikorwa'}</p><p className="text-xs text-slate-500">{item.district} · {item.duration || item.age || 'Igihe ntikizwi'} · {new Date(item.createdAt).toLocaleDateString()}</p></div></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.assessment?.urgency === 'high' ? 'bg-red-50 text-red-700' : 'bg-sky-50 text-sky-800'}`}>{item.assessment?.urgency || 'isuzuma'}</span></div>{item.assessment?.veterinarianReview && <p className="rounded-lg bg-sky-50 p-2 text-xs text-sky-900">Review: {item.assessment.veterinarianReview.note} · {item.assessment.veterinarianReview.reviewer}</p>}<div className="flex flex-col gap-2 sm:flex-row"><input value={notes[item.id] || ''} onChange={e => setNotes(previous => ({ ...previous, [item.id]: e.target.value }))} placeholder="Andika inyandiko y’isuzuma rya veterineri..." className="min-h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm"/><button disabled={savingId === item.id} onClick={() => void saveReview(item.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-sky-700 px-3 text-xs font-semibold text-white disabled:opacity-50"><Save className="h-4 w-4"/>{savingId === item.id ? 'Saving...' : 'Save review'}</button></div></div>)}</div> : <p className="p-5 text-sm text-slate-500">Nta dosiye z’amatungo ziraboneka ubu.</p>}
    </article>
  </section>;
}
