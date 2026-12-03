'use client';

import React, { useEffect, useState } from 'react';
import { AgronomistDashboard } from './AgronomistDashboard';
import { VeterinarianDashboard } from './VeterinarianDashboard';
import { Clock3, ShieldCheck, XCircle } from 'lucide-react';

type Identity = { status: 'approved' | 'pending' | 'rejected'; professionalType: 'agronomist' | 'veterinarian'; reviewerNote?: string | null };

export function AgroVetWorkspace({ name }: { name: string }) {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    fetch('/api/agrovet/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to verify AgroVet access.');
        if (active) setIdentity(data);
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Unable to verify access.'); });
    return () => { active = false; };
  }, []);
  if (error) return <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700">{error}</div>;
  if (!identity) return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Turimo kugenzura uburenganzira bwa AgroVet...</div>;
  if (identity.status === 'pending') return <section className="mx-auto max-w-xl rounded-3xl border border-amber-200 bg-white p-7 text-center shadow-sm">
    <Clock3 className="mx-auto h-12 w-12 text-amber-600"/>
    <h1 className="mt-4 text-2xl font-bold text-slate-900">Ubusabe bwawe burasuzumwa</h1>
    <p className="mt-2 text-sm text-slate-600">Ibyangombwa byawe bya {identity.professionalType === 'agronomist' ? 'Agronomist' : 'Veterinarian'} byakiriwe. Admin agomba kubyemeza mbere y’uko winjira muri dashboard.</p>
    <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800"><ShieldCheck className="h-4 w-4"/> Pending Admin Approval</p>
  </section>;
  if (identity.status === 'rejected') return <section className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-white p-7 text-center">
    <XCircle className="mx-auto h-12 w-12 text-red-600"/><h1 className="mt-4 text-2xl font-bold text-slate-900">Ubusabe nt bwemejwe</h1>
    <p className="mt-2 text-sm text-slate-600">{identity.reviewerNote || 'Hamagara Admin kugira ngo umenye impamvu n’uko wakosora ubusabe.'}</p>
  </section>;
  return identity.professionalType === 'agronomist'
    ? <AgronomistDashboard name={name}/>
    : <VeterinarianDashboard name={name}/>;
}
