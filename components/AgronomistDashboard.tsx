'use client';

import React, { useEffect, useState } from 'react';
import { Activity, ClipboardCheck, Clock3, RefreshCw, Sprout } from 'lucide-react';

type Payload = {
  summary: { total: string; pending: string; verified: string; escalated: string };
  cases: Array<{ id: string; cropId: string; district: string; farmerName: string; caseStatus: string; createdAt: string }>;
};

export function AgronomistDashboard({ name }: { name: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/agrovet/agronomist/overview', { credentials: 'same-origin', cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Agronomy data unavailable');
      setData(payload);
    } catch (e) { setError(e instanceof Error ? e.message : 'Request failed'); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    let active = true;
    fetch('/api/agrovet/agronomist/overview', { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Agronomy data unavailable');
        if (active) setData(payload);
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Agronomy data unavailable'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const reviewCase = async (caseId: string) => {
    setReviewingId(caseId);
    try {
      const response = await fetch('/api/cases', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ caseId, caseStatus: 'verified', agronomeNotes: reviewNote || 'Reviewed by approved Agronomist.' }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Review failed');
      setReviewNote('');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Review failed'); }
    finally { setReviewingId(''); }
  };
  const cards = [
    { label: 'Imanza z’imyaka', value: data?.summary.total ?? '—', icon: Sprout },
    { label: 'Zitegereje isuzuma', value: data?.summary.pending ?? '—', icon: Clock3 },
    { label: 'Zemejwe', value: data?.summary.verified ?? '—', icon: ClipboardCheck },
    { label: 'Zoherejwe kuri RAB', value: data?.summary.escalated ?? '—', icon: Activity },
  ];
  return <section className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm font-semibold text-emerald-700">AGROVET · AGRONOMIST</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Agronomist Dashboard</h1><p className="text-sm text-slate-600">Murakaza neza, {name}. Gucunga ibibazo by’imyaka n’inama z’ubuhinzi.</p></div>
      <button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"><RefreshCw className="h-4 w-4"/>Refresh</button>
    </header>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(({label,value,icon:Icon}) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Icon className="h-5 w-5 text-emerald-700"/><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900">{value}</p></article>)}</div>
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-4"><h2 className="font-bold text-slate-900">Ibibazo by’imyaka biheruka</h2><p className="text-xs text-slate-500">Amakuru abitswe muri AgroCare database · Review actions</p><input aria-label="Review note" value={reviewNote} onChange={e => setReviewNote(e.target.value)} placeholder="Andika inama ngufi (optional)" className="mt-3 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"/></div>
      {loading ? <p className="p-5 text-sm text-slate-500">Turimo kuzana amakuru...</p> : error ? <p role="alert" className="p-5 text-sm text-red-700">{error}</p> : data?.cases.length ? <div className="divide-y divide-slate-100">{data.cases.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"><div><p className="font-semibold text-slate-800">{item.cropId} · {item.farmerName}</p><p className="text-xs text-slate-500">{item.district} · {new Date(item.createdAt).toLocaleDateString()}</p></div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{item.caseStatus}</span>{item.caseStatus === 'pending_agronome' && <button disabled={!!reviewingId} onClick={() => void reviewCase(item.id)} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{reviewingId === item.id ? 'Saving...' : 'Mark reviewed'}</button>}</div></div>)}</div> : <p className="p-5 text-sm text-slate-500">Nta manza z’imyaka ziraboneka ubu.</p>}
    </article>
  </section>;
}
