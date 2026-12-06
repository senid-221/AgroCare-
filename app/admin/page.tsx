import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { ArrowRight, FlaskConical, ShieldCheck, Stethoscope, BookOpen, FileSearch } from 'lucide-react';
import { getAdminSession } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function AdminHubPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/admin/login');
  const items = [
    { href: '/admin/research', title: 'Research Center', description: 'Manage research projects, collaborators, experiments, scientific references and documents.', icon: FlaskConical },
    { href: '/admin/disease-library', title: 'Diseases & Medicines', description: 'Browse sourced crop and livestock diseases, symptoms, prevention and veterinarian-guided treatment references.', icon: BookOpen },
    { href: '/admin/rab-laboratory-reports', title: 'RAB Laboratory Reports', description: 'Open official RAB reports and laboratory resources for livestock, crops, soil and water.', icon: FileSearch },
    { href: '/admin/agrovet', title: 'AgroVet applications', description: 'Review professional applications and access evidence submitted by specialists.', icon: Stethoscope },
  ];
  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 bg-slate-50 px-4 py-8">
    <header className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
        <Image src="/agrocare-logo(1).webp" alt="AgroCare logo" width={64} height={64} priority className="h-full w-full object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-blue-700"><ShieldCheck className="h-4 w-4" /> AGROCARE · ADMINISTRATION</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Admin workspace</h1>
        <p className="mt-2 text-sm text-slate-600">Choose an administration workspace.</p>
        <p className="mt-1 text-sm text-slate-500">{admin.identifier}</p>
      </div>
    </header>
    <div className="grid gap-4 sm:grid-cols-2">{items.map(item => <Link key={item.href} href={item.href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100"><item.icon className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" /></span><h2 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open workspace <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </Link>)}</div>
  </main>;
}
