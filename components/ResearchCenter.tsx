'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CheckCircle2, ClipboardList, ExternalLink, FileText, FlaskConical,
  Loader2, Plus, RefreshCw, Users, Sprout, PawPrint, ShieldCheck, X,
} from 'lucide-react';

type Project = { id: string; title: string; researchArea: 'crop' | 'livestock' | 'cross_cutting'; focus: string; objective: string; status: string; leadOrganization: string; createdAt: string };
type Member = { id: string; projectId: string; fullName: string; institution: string; expertise: string; email: string | null; role: string; status: string };
type Experiment = { id: string; projectId: string; title: string; hypothesis: string; methodSummary: string; status: string; outcomeSummary: string | null; safetyReviewed: boolean; leadResearcher: string | null };
type Reference = { id: string; projectId: string; title: string; authors: string | null; publicationYear: number | null; sourceUrl: string; notes: string | null };
type DocumentItem = { id: string; projectId: string; title: string; documentType: string; fileUrl: string; notes: string | null };
type ResearchOutput = { id: string; projectId: string; title: string; studyLocation: string | null; leadResearcher: string | null; abstract: string; methodology: string; findings: string; conclusion: string; limitations: string | null; recommendations: string | null; completedOn: string; evidenceUrl: string | null; reportUrl: string | null; publicationUrl: string | null; status: string };
type Data = { projects: Project[]; members: Member[]; experiments: Experiment[]; references: Reference[]; documents: DocumentItem[]; outputs: ResearchOutput[] };
type Tab = 'overview' | 'team' | 'experiments' | 'references' | 'documents' | 'completed';
const emptyData: Data = { projects: [], members: [], experiments: [], references: [], documents: [], outputs: [] };

const statusLabels: Record<string, string> = {
  planning: 'Itegura', draft: 'Inyandiko y’ibanze', active: 'Irakomeje', paused: 'Yahagaritswe by’agateganyo',
  completed: 'Yarangiye', published: 'Byasohotse', archived: 'Yashyizwe mu bubiko', planned: 'Yateguwe',
  awaiting_approval: 'Itegereje uruhushya', approved: 'Yemejwe', in_progress: 'Irakorwa',
  stopped: 'Yahagaritswe', proposed: 'Yatanzweho igitekerezo', invited: 'Yatumiwe',
  confirmed: 'Yemejwe', inactive: 'Ntikiri gukora',
};
const statusClass = (status: string) => status === 'active' || status === 'completed' || status === 'confirmed' || status === 'approved'
  ? 'bg-emerald-50 text-emerald-700' : status === 'stopped' || status === 'archived'
    ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-800';

export function ResearchCenter() {
  const [data, setData] = useState<Data>(emptyData);
  const [selectedId, setSelectedId] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<'project' | 'member' | 'experiment' | 'reference' | 'document' | 'completed_research'>('experiment');
  const [form, setForm] = useState<Record<string, string>>({});

  const selected = data.projects.find(project => project.id === selectedId) || data.projects[0];
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/research', { credentials: 'same-origin', cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Research data could not be loaded.');
      setData({ ...emptyData, ...payload });
      setSelectedId(current => current && payload.projects?.some((p: Project) => p.id === current) ? current : payload.projects?.[0]?.id || '');
    } catch (e) { setError(e instanceof Error ? e.message : 'Research data could not be loaded.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);

  const projectMembers = useMemo(() => data.members.filter(x => x.projectId === selected?.id), [data.members, selected?.id]);
  const projectExperiments = useMemo(() => data.experiments.filter(x => x.projectId === selected?.id), [data.experiments, selected?.id]);
  const projectReferences = useMemo(() => data.references.filter(x => x.projectId === selected?.id), [data.references, selected?.id]);
  const projectDocuments = useMemo(() => data.documents.filter(x => x.projectId === selected?.id), [data.documents, selected?.id]);
  const projectOutputs = useMemo(() => data.outputs.filter(x => x.projectId === selected?.id), [data.outputs, selected?.id]);

  const openForm = (type: typeof formType) => { setFormType(type); setForm({}); setShowForm(true); setError(''); setNotice(''); };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected && formType !== 'project') return;
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/research', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: formType, projectId: selected?.id }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save this research record.');
      setShowForm(false); setNotice('Byabitswe neza.'); setForm({});
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save this research record.'); }
    finally { setSaving(false); }
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ElementType; count?: number }> = [
    { id: 'overview', label: 'Incamake', icon: ClipboardList },
    { id: 'team', label: 'Abafatanyabikorwa', icon: Users, count: projectMembers.length },
    { id: 'experiments', label: 'Ibizamini', icon: FlaskConical, count: projectExperiments.length },
    { id: 'references', label: 'Ubushakashatsi', icon: BookOpen, count: projectReferences.length },
    { id: 'documents', label: 'Inyandiko', icon: FileText, count: projectDocuments.length },
    { id: 'completed', label: 'Ubushakashatsi bwarangiye', icon: CheckCircle2, count: projectOutputs.length },
  ];

  return <main className="mx-auto min-h-screen max-w-6xl space-y-6 bg-slate-50 px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-xs font-bold tracking-[0.16em] text-blue-700">AGROCARE · SCIENTIFIC WORKSPACE</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Research Center</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Ahantu hamwe ho gucunga imishinga, abashakashatsi, ibizamini n’ibimenyetso bya siyansi.</p></div>
      <div className="flex gap-2"><button onClick={() => openForm('project')} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-700 px-3 text-sm font-semibold text-white"><Plus className="h-4 w-4"/>Umushinga mushya</button><a href="/admin" className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">Admin home</a><button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700"><RefreshCw className="h-4 w-4"/>Ongera urebe</button></div>
    </header>

    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><X className="mt-0.5 h-4 w-4 shrink-0"/>{error}</div>}
    {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>}

    {loading ? <div className="flex min-h-56 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"><Loader2 className="h-5 w-5 animate-spin"/>Turimo kuzana amakuru y’ubushakashatsi...</div> : <>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Imishinga', value: data.projects.length, icon: ClipboardList },
          { label: 'Abafatanyabikorwa', value: data.members.length, icon: Users },
          { label: 'Ibizamini', value: data.experiments.length, icon: FlaskConical },
          { label: 'Ubushakashatsi bwarangiye', value: data.outputs.filter(x => x.status !== 'draft').length, icon: CheckCircle2 },
          { label: 'Inyandiko n’amasoko', value: data.documents.length + data.references.length, icon: BookOpen },
        ].map(item => <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-sm text-slate-500"><span>{item.label}</span><item.icon className="h-4 w-4 text-blue-700"/></div><p className="mt-2 text-3xl font-bold tabular-nums text-slate-950">{item.value}</p></div>)}
      </section>

      <section className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-bold text-slate-900">Imishinga</h2><span className="text-xs text-slate-500">{data.projects.length}</span></div>
          {data.projects.map(project => <button key={project.id} onClick={() => { setSelectedId(project.id); setTab('overview'); }} className={`w-full rounded-2xl border p-4 text-left transition ${selected?.id === project.id ? 'border-blue-400 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
            <div className="flex items-start justify-between gap-2"><span className="text-sm font-bold leading-5 text-slate-900">{project.title}</span>{project.researchArea === 'crop' ? <Sprout className="h-4 w-4 shrink-0 text-emerald-700"/> : <PawPrint className="h-4 w-4 shrink-0 text-amber-700"/>}</div>
            <p className="mt-1 text-xs text-slate-500">{project.focus}</p><span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(project.status)}`}>{statusLabels[project.status] || project.status}</span>
          </button>)}
          {data.projects.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">Nta mushinga uraboneka. Reba niba migration 006 yarashyizwe muri database.</p>}
        </aside>

        <section className="min-w-0 space-y-4">
          {selected ? <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-wider text-blue-700">RESEARCH PROJECT</p><h2 className="mt-1 text-xl font-bold text-slate-950">{selected.title}</h2><p className="mt-1 text-sm text-slate-500">{selected.focus} · {selected.leadOrganization}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(selected.status)}`}>{statusLabels[selected.status] || selected.status}</span></div>
              <p className="mt-4 text-sm leading-6 text-slate-700">{selected.objective}</p>
              {selected.focus.toLowerCase().includes('rymv') && <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0"/><span>Nta muti ukiza RYMV wemejwe muri uyu mushinga. Uburyo ubwo ari bwo bwose bugomba kubanza gukorerwa ubushakashatsi no kwemezwa n’abahanga n’inzego zibishinzwe.</span></div>}
            </div>
            <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">{tabs.map(item => <button key={item.id} onClick={() => setTab(item.id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold ${tab === item.id ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><item.icon className="h-4 w-4"/>{item.label}{item.count !== undefined && <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === item.id ? 'bg-white/20' : 'bg-slate-100'}`}>{item.count}</span>}</button>)}</div>

            {tab === 'overview' && <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold text-slate-900">Intego y’ubushakashatsi</h3><p className="mt-2 text-sm leading-6 text-slate-600">{selected.objective}</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold text-slate-900">Intambwe ziteganyijwe</h3><ol className="mt-3 space-y-2 text-sm text-slate-600"><li>1. Kwiga ubushakashatsi bwamaze gukorwa</li><li>2. Gushaka abafatanyabikorwa n’impuguke</li><li>3. Gutegura no kwemeza research protocol</li><li>4. Ibizamini bya laboratwari byemewe</li><li>5. Gusesengura ibisubizo no gutanga raporo</li></ol></div>
            </div>}

            {tab !== 'overview' && <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-slate-900">{tabs.find(x => x.id === tab)?.label}</h3><button onClick={() => openForm(tab === 'team' ? 'member' : tab === 'experiments' ? 'experiment' : tab === 'references' ? 'reference' : tab === 'completed' ? 'completed_research' : 'document')} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-700 px-3 text-sm font-semibold text-white hover:bg-blue-800"><Plus className="h-4 w-4"/>Ongeraho</button></div>

              {tab === 'team' && (projectMembers.length ? projectMembers.map(item => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-semibold text-slate-900">{item.fullName}</h4><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{statusLabels[item.status] || item.status}</span></div><p className="mt-1 text-sm text-slate-600">{item.institution} · {item.expertise}</p><p className="mt-1 text-xs text-slate-500">{item.role.replaceAll('_', ' ')}{item.email ? ' · ' + item.email : ''}</p></article>) : <Empty text="Nta mufatanyabikorwa urashyirwamo. RAB n’abashakashatsi bazongerwamo nyuma yo kwemeza ubufatanye." />)}
              {tab === 'experiments' && (projectExperiments.length ? projectExperiments.map(item => <article key={item.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-semibold text-slate-900">{item.title}</h4><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{statusLabels[item.status] || item.status}</span></div><p className="text-sm text-slate-700"><strong>Hypothesis:</strong> {item.hypothesis}</p><p className="text-sm text-slate-600"><strong>Method:</strong> {item.methodSummary}</p><p className="text-xs text-slate-500">Lead: {item.leadResearcher || 'Not assigned'} · Safety review: {item.safetyReviewed ? 'Reviewed' : 'Not yet reviewed'}</p>{item.outcomeSummary && <p className="rounded-lg bg-slate-50 p-3 text-sm">{item.outcomeSummary}</p>}</article>) : <Empty text="Nta kizamini kirandikwa. Ibizamini byose bigomba kubanza kwemezwa n’abashakashatsi n’inzego zibishinzwe." />)}
              {tab === 'references' && (projectReferences.length ? projectReferences.map(item => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4"><a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-start gap-2 font-semibold text-blue-700 hover:underline">{item.title}<ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0"/></a><p className="mt-1 text-xs text-slate-500">{item.authors || 'Authors not entered'} · {item.publicationYear || 'Year not entered'}</p>{item.notes && <p className="mt-2 text-sm text-slate-600">{item.notes}</p>}</article>) : <Empty text="Ongeramo inyandiko za siyansi, inyandiko z’ubushakashatsi n’amasoko yizewe." />)}
              {tab === 'documents' && (projectDocuments.length ? projectDocuments.map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><h4 className="font-semibold text-slate-900">{item.title}</h4><p className="text-xs text-slate-500">{item.documentType.replaceAll('_', ' ')}{item.notes ? ' · ' + item.notes : ''}</p></div><a href={item.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700">Fungura <ExternalLink className="h-3.5 w-3.5"/></a></article>) : <Empty text="Nta nyandiko irashyirwamo. Shyiramo HTTPS link y’inyandiko ibitswe ahizewe." />)}
              {tab === 'completed' && (projectOutputs.length ? projectOutputs.map(item => <article key={item.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-bold text-slate-950">{item.title}</h4><p className="mt-1 text-xs text-slate-500">Yarangiye: {new Date(item.completedOn).toLocaleDateString()} {item.studyLocation ? `· ${item.studyLocation}` : ''} {item.leadResearcher ? `· ${item.leadResearcher}` : ''}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{item.status === 'draft' ? 'Inyandiko itegurwa' : item.status === 'completed' ? 'Ubushakashatsi bwarangiye' : 'Byasohotse'}</span></div>
                <div><h5 className="text-xs font-bold uppercase tracking-wide text-slate-500">Incamake</h5><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.abstract}</p></div>
                <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3"><h5 className="text-xs font-bold text-slate-600">Uburyo bwakoreshejwe</h5><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{item.methodology}</p></div><div className="rounded-xl bg-slate-50 p-3"><h5 className="text-xs font-bold text-slate-600">Ibyavuye mu bushakashatsi</h5><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{item.findings}</p></div></div>
                <div><h5 className="text-xs font-bold uppercase tracking-wide text-slate-500">Umwanzuro</h5><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.conclusion}</p></div>
                {item.limitations && <div><h5 className="text-xs font-bold text-slate-600">Imbogamizi</h5><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{item.limitations}</p></div>}
                {item.recommendations && <div><h5 className="text-xs font-bold text-slate-600">Ibyifuzo</h5><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{item.recommendations}</p></div>}
                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-sm font-semibold">{item.evidenceUrl && <a href={item.evidenceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-700">Ibimenyetso <ExternalLink className="h-3.5 w-3.5"/></a>}{item.reportUrl && <a href={item.reportUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-700">Raporo <ExternalLink className="h-3.5 w-3.5"/></a>}{item.publicationUrl && <a href={item.publicationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-700">Publication <ExternalLink className="h-3.5 w-3.5"/></a>}</div>
              </article>) : <Empty text="Nta bushakashatsi burashyirwa hano. Ongeramo ibyakozwe, ibisubizo byabonetse, umwanzuro n’inyandiko z’ibimenyetso." />)}
            </div>}
          </> : <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><FlaskConical className="mx-auto h-10 w-10 text-slate-400"/><h2 className="mt-3 font-bold">Research projects ntizabonetse</h2><p className="mt-1 text-sm text-slate-500">Shyira migration 006 muri Neon kugira ngo umushinga wa RYMV ugaragare.</p></div>}
        </section>
      </section>
    </>}

    {showForm && (selected || formType === 'project') && <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowForm(false); }}>
      <form onSubmit={save} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-950">{formType === 'project' ? 'Tangiza umushinga mushya' : formType === 'member' ? 'Ongeramo umufatanyabikorwa' : formType === 'experiment' ? 'Andika ikizamini giteganyijwe' : formType === 'reference' ? 'Ongeramo isoko rya siyansi' : formType === 'completed_research' ? 'Andika ubushakashatsi bwarangiye' : 'Ongeramo inyandiko'}</h2><button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5"/></button></div>
        {formType === 'project' && <><Field label="Izina ry’umushinga" name="title" form={form} setForm={setForm} required/><Field label="Indwara cyangwa icyerekezo" name="focus" form={form} setForm={setForm} required/><Field label="Intego y’ubushakashatsi" name="objective" form={form} setForm={setForm} required area/><label className="block text-sm font-medium text-slate-700">Icyiciro<select value={form.researchArea || 'crop'} onChange={e => setForm(p => ({...p,researchArea:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-300 p-3"><option value="crop">Indwara z’ibihingwa</option><option value="livestock">Indwara z’amatungo</option><option value="cross_cutting">Ubushakashatsi rusange</option></select></label></>}
        {formType === 'member' && <><Field label="Amazina" name="fullName" form={form} setForm={setForm} required/><Field label="Ikigo akorera" name="institution" form={form} setForm={setForm} required/><Field label="Ubumenyi / umwuga" name="expertise" form={form} setForm={setForm} required/><Field label="Email (si ngombwa)" name="email" form={form} setForm={setForm}/><label className="block text-sm font-medium text-slate-700">Uruhare<select value={form.role || 'collaborator'} onChange={e => setForm(p => ({...p, role:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-300 p-3"><option value="principal_investigator">Principal investigator</option><option value="researcher">Researcher</option><option value="laboratory_partner">Laboratory partner</option><option value="advisor">Advisor</option><option value="collaborator">Collaborator</option></select></label></>}
        {formType === 'experiment' && <><Field label="Izina ry’ikizamini" name="title" form={form} setForm={setForm} required/><Field label="Hypothesis / ikibazo tugerageza gusubiza" name="hypothesis" form={form} setForm={setForm} required area/><Field label="Uburyo bwateganyijwe (method summary)" name="methodSummary" form={form} setForm={setForm} required area/><Field label="Umushakashatsi uzayobora (niba ahari)" name="leadResearcher" form={form} setForm={setForm}/><p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">Iyi nyandiko ni igitekerezo gusa. Ntihindura status y’ikizamini ngo ibe approved; uruhushya n’isuzuma ry’umutekano bigomba kubanza kuboneka.</p></>}
        {formType === 'reference' && <><Field label="Umutwe w’inyandiko" name="title" form={form} setForm={setForm} required/><Field label="Abanditsi" name="authors" form={form} setForm={setForm}/><Field label="Umwaka yasohotsemo" name="publicationYear" form={form} setForm={setForm}/><Field label="HTTPS URL" name="sourceUrl" form={form} setForm={setForm} required/><Field label="Icyo iyi nyandiko itumarira" name="notes" form={form} setForm={setForm} area/></>}
        {formType === 'completed_research' && <><Field label="Umutwe w’ubushakashatsi" name="title" form={form} setForm={setForm} required/><Field label="Aho bwakorewe" name="studyLocation" form={form} setForm={setForm}/><Field label="Umushakashatsi wayoboye" name="leadResearcher" form={form} setForm={setForm}/><Field label="Itariki ubushakashatsi bwarangiriyeho" name="completedOn" form={form} setForm={setForm} required/><Field label="Incamake y’ubushakashatsi" name="abstract" form={form} setForm={setForm} required area/><Field label="Methodology / Uburyo bwakoreshejwe" name="methodology" form={form} setForm={setForm} required area/><Field label="Findings / Ibyavuye mu bushakashatsi" name="findings" form={form} setForm={setForm} required area/><Field label="Conclusion / Umwanzuro" name="conclusion" form={form} setForm={setForm} required area/><Field label="Limitations / Imbogamizi" name="limitations" form={form} setForm={setForm} area/><Field label="Recommendations / Ibyifuzo" name="recommendations" form={form} setForm={setForm} area/><Field label="Evidence URL (HTTPS)" name="evidenceUrl" form={form} setForm={setForm}/><Field label="Report URL (HTTPS)" name="reportUrl" form={form} setForm={setForm}/><Field label="Publication URL (iyo byasohotse)" name="publicationUrl" form={form} setForm={setForm}/><label className="block text-sm font-medium text-slate-700">Imiterere<select value={form.status || 'draft'} onChange={e => setForm(p => ({...p,status:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-300 p-3"><option value="draft">Draft – irategurwa</option><option value="completed">Completed – yarangiye (bisaba evidence/report)</option><option value="published">Published – yasohotse (bisaba publication URL)</option></select></label><p className="rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-900">Andika ibisubizo byavuye mu bushakashatsi nyakuri. Ntushyireho imibare cyangwa imyanzuro itagenzuwe. “Completed” isaba link y’ibimenyetso cyangwa raporo; “Published” isaba link y’aho byasohotse.</p></>}
        {formType === 'document' && <><Field label="Izina ry’inyandiko" name="title" form={form} setForm={setForm} required/><label className="block text-sm font-medium text-slate-700">Ubwoko<select value={form.documentType || 'concept_note'} onChange={e => setForm(p => ({...p,documentType:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-300 p-3"><option value="concept_note">Concept note</option><option value="protocol">Research protocol</option><option value="report">Research report</option><option value="approval">Approval / permit</option><option value="dataset">Dataset</option><option value="other">Other</option></select></label><Field label="HTTPS link y’inyandiko" name="fileUrl" form={form} setForm={setForm} required/><Field label="Ibisobanuro" name="notes" form={form} setForm={setForm} area/></>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setShowForm(false)} className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700">Subira inyuma</button><button disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white disabled:opacity-50">{saving && <Loader2 className="h-4 w-4 animate-spin"/>}Bika</button></div>
      </form>
    </div>}
  </main>;
}

function Field({ label, name, form, setForm, required, area }: { label: string; name: string; form: Record<string,string>; setForm: React.Dispatch<React.SetStateAction<Record<string,string>>>; required?: boolean; area?: boolean }) {
  const cls = 'mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  return <label className="block text-sm font-medium text-slate-700">{label}{area ? <textarea required={required} value={form[name] || ''} onChange={e => setForm(p => ({...p,[name]:e.target.value}))} rows={3} className={cls}/> : <input required={required} type={name === 'publicationYear' ? 'number' : name === 'email' ? 'email' : name === 'completedOn' ? 'date' : 'text'} value={form[name] || ''} onChange={e => setForm(p => ({...p,[name]:e.target.value}))} className={cls}/>}</label>;
}
function Empty({ text }: { text: string }) { return <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">{text}</div>; }
