'use client';

import { ArrowLeft, ExternalLink, FileText, FlaskConical, Leaf, PawPrint, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type Report = { title: string; year: string; category: 'Livestock laboratory' | 'Crop and soil laboratory' | 'General RAB report'; description: string; url: string; format: string };
const reports: Report[] = [
  {
    title: 'RAB Annual Report 2023/2024',
    year: '2023–2024',
    category: 'Livestock laboratory',
    description: 'Includes the veterinary laboratory diagnostic sections and national disease surveillance results, including samples tested for diseases in poultry, cattle, goats, sheep and pigs. Also contains plant pathology and molecular biology research sections.',
    url: 'https://www.rab.gov.rw/fileadmin/user_upload/RAB/Publications/Reports/RAB_Annual_2023-24.pdf',
    format: 'PDF · Official RAB annual report',
  },
  {
    title: 'RAB Annual Report 2020/2021',
    year: '2020–2021',
    category: 'Livestock laboratory',
    description: 'Describes the national veterinary diagnostic laboratory, disease surveillance and laboratory capacity for animal diseases. Also covers soil and plant analytical laboratory activities.',
    url: 'https://www.rab.gov.rw/fileadmin/user_upload/RAB/Publications/Reports/RAB_Annual_2020-2021_FY.pdf',
    format: 'PDF · Official RAB annual report',
  },
  {
    title: 'RAB Annual Report 2017/2018',
    year: '2017–2018',
    category: 'Livestock laboratory',
    description: 'Contains veterinary laboratory diagnostic information, including serological testing for brucellosis in livestock and sample summaries.',
    url: 'https://www.rab.gov.rw/fileadmin/user_upload/RAB/Publications/Reports/RAB_ANNUAL_REPORT_2017-2018.pdf',
    format: 'PDF · Official RAB annual report',
  },
  {
    title: 'Soil and Plant Analytical Laboratory',
    year: 'RAB laboratory service',
    category: 'Crop and soil laboratory',
    description: 'Official RAB information about soil, water, forage and plant-tissue testing services and the parameters analyzed by the laboratory.',
    url: 'https://www.rab.gov.rw/1-1/news/banana-program-1',
    format: 'Web page · Official RAB laboratory information',
  },
  {
    title: 'Plant and Microbial Biotechnology',
    year: 'RAB research programme',
    category: 'Crop and soil laboratory',
    description: 'Describes RAB plant pathology and molecular biology laboratory work, including plant disease diagnosis and characterization using microbiology and molecular methods.',
    url: 'https://www.rab.gov.rw/1-1/news/plant-microbial-biotechnology',
    format: 'Web page · Official RAB research information',
  },
  {
    title: 'Veterinary Services and Diagnostic Laboratory',
    year: 'RAB laboratory service',
    category: 'Livestock laboratory',
    description: 'Official overview of veterinary diagnostic laboratory sections, including virology, bacteriology, serology, pathology, helminthology and protozoology, plus satellite laboratories.',
    url: 'https://www.rab.gov.rw/1-1/news/veterinary-services',
    format: 'Web page · Official RAB laboratory information',
  },
];

export function RABLaboratoryReports() {
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState('all');
  const filtered = useMemo(() => reports.filter(report =>
    (category === 'all' || report.category === category) &&
    (!term || [report.title, report.year, report.description, report.category].join(' ').toLowerCase().includes(term.toLowerCase()))
  ), [term, category]);

  return <main className="mx-auto min-h-screen max-w-6xl space-y-6 bg-slate-50 px-4 py-7 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <a href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="h-4 w-4"/>Subira kuri Admin</a>
        <p className="mt-4 text-xs font-bold tracking-[0.16em] text-blue-700">AGROCARE · RESEARCH CENTER</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">RAB Laboratory Reports</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Ububiko bw’inyandiko za RAB ziboneka ku mugaragaro, zijyanye n’isuzuma ry’indwara z’amatungo, ibihingwa, ubutaka n’amazi.</p>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"><FileText className="h-5 w-5 text-blue-700"/>{reports.length} resources</div>
    </header>

    <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950">
      <strong>Icyitonderwa:</strong> Izi ni raporo rusange za RAB n’amakuru ya laboratwari yasohotse ku mugaragaro; si ibisubizo byihariye by’icyitegererezo cy’umuhinzi (individual sample test certificates). Buri nyandiko ifungurwa ku rubuga rwa RAB. Ntitwahinduye cyangwa ngo twiyitirire raporo za RAB.
    </section>

    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
      <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Shakisha raporo, umwaka cyangwa laboratwari..." className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"/></div>
      <select value={category} onChange={e=>setCategory(e.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
        <option value="all">Laboratwari zose</option><option value="Livestock laboratory">Laboratwari y’amatungo</option><option value="Crop and soil laboratory">Laboratwari y’ibihingwa n’ubutaka</option>
      </select>
    </section>

    <section className="grid gap-4 md:grid-cols-2">
      {filtered.map(report => <article key={report.title} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">{report.category === 'Livestock laboratory' ? <PawPrint className="h-5 w-5"/> : <Leaf className="h-5 w-5"/>}</span>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-blue-700">{report.year}</p><h2 className="mt-1 text-lg font-bold leading-6 text-slate-950">{report.title}</h2></div>
        </div>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{report.description}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500">{report.format}</span>
          <a href={report.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Fungura raporo <ExternalLink className="h-4 w-4"/></a>
        </div>
      </article>)}
    </section>
    {filtered.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Nta raporo ibonetse kuri iri shakisha.</p>}

    <footer className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
      <div className="flex items-center gap-2 font-bold text-slate-900"><FlaskConical className="h-4 w-4 text-blue-700"/>Source institution: Rwanda Agriculture and Animal Resources Development Board (RAB)</div>
      <p className="mt-1">Official publications portal: <a className="font-semibold text-blue-700 underline" href="https://www.rab.gov.rw/publications" target="_blank" rel="noreferrer">rab.gov.rw/publications</a>. This catalogue contains selected public resources, not an exhaustive archive of all RAB laboratory records.</p>
    </footer>
  </main>;
}
