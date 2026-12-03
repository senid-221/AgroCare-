'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';

type Application = {
  id: string; fullName: string; identifier: string; professionalType: 'agronomist' | 'veterinarian';
  qualification: string; institution: string; registrationNumber: string | null;
  experienceYears: number; proofFileName: string; proofMimeType: string; status: string;
  reviewerNote: string | null; createdAt: string;
};

export function AgroVetAdminPanel() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/agrovet-applications', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load applications.');
      setApplications(data.applications || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load applications.'); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    let active = true;
    fetch('/api/admin/agrovet-applications', { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Unable to load applications.');
        if (active) setApplications(payload.applications || []);
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Unable to load applications.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const review = async (id: string, status: 'approved' | 'rejected') => {
    setSavingId(id); setError('');
    try {
      const response = await fetch(`/api/admin/agrovet-applications/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ status, reviewerNote: notes[id] || '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to review application.');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Review failed.'); }
    finally { setSavingId(''); }
  };
  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 bg-slate-50 px-4 py-8">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-bold tracking-wider text-blue-700">AGROCARE · ADMINISTRATION</p><h1 className="mt-1 text-2xl font-bold text-slate-900">AgroVet applications</h1><p className="text-sm text-slate-600">Suzuma ibyangombwa by’abasaba kuba Agronomist cyangwa Veterinarian.</p></div>
      <button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"><RefreshCw className="h-4 w-4"/>Refresh</button>
    </header>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Turimo kuzana ubusabe...</p> : applications.length === 0 ? <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Nta busabe bwa AgroVet buraboneka.</p> : <div className="space-y-4">
      {applications.map(app => <article key={app.id} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="font-bold text-slate-900">{app.fullName}</h2><p className="text-sm text-slate-600">{app.identifier}</p><p className="mt-1 text-xs font-semibold uppercase text-blue-700">{app.professionalType}</p></div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${app.status === 'pending' ? 'bg-amber-50 text-amber-800' : app.status === 'approved' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>{app.status}</span>
        </div>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><span className="text-slate-500">Qualification:</span> {app.qualification}</p>
          <p><span className="text-slate-500">Institution:</span> {app.institution}</p>
          <p><span className="text-slate-500">License:</span> {app.registrationNumber || 'Not supplied'}</p>
          <p><span className="text-slate-500">Experience:</span> {app.experienceYears} years</p>
        </div>
        <a href={`/api/admin/agrovet-applications/${app.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 underline"><FileText className="h-4 w-4"/>View proof: {app.proofFileName}</a>
        {app.reviewerNote && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">Admin note: {app.reviewerNote}</p>}
        {app.status === 'pending' && <>
          <textarea value={notes[app.id] || ''} onChange={e => setNotes(previous => ({ ...previous, [app.id]: e.target.value }))} placeholder="Impamvu cyangwa ubutumwa bwohererezwa usaba (bisabwa mu gihe cyo kwanga)" className="min-h-20 w-full rounded-xl border border-slate-200 p-3 text-sm"/>
          <div className="flex flex-wrap gap-2">
            <button disabled={!!savingId} onClick={() => void review(app.id, 'approved')} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white disabled:opacity-50"><CheckCircle2 className="h-4 w-4"/>{savingId === app.id ? 'Saving...' : 'Approve & activate'}</button>
            <button disabled={!!savingId || (notes[app.id] || '').trim().length < 3} onClick={() => void review(app.id, 'rejected')} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 disabled:opacity-50"><XCircle className="h-4 w-4"/>Reject</button>
          </div>
        </>}
      </article>)}
    </div>}
    <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4"/> Page access is enforced by the server-side administrator allowlist.</p>
  </main>;
}
