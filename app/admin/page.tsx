import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FlaskConical, Stethoscope } from 'lucide-react';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function AdminHubPage() {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  if (!isAgroVetAdmin(user)) redirect('/');
  const items = [
    { href: '/admin/research', title: 'Research Center', description: 'Manage research projects, collaborators, experiments, scientific references and documents.', icon: FlaskConical },
    { href: '/admin/agrovet', title: 'AgroVet applications', description: 'Review professional applications and access evidence submitted by specialists.', icon: Stethoscope },
  ];
  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 bg-slate-50 px-4 py-8">
    <header><p className="text-xs font-bold tracking-wider text-blue-700">AGROCARE · ADMINISTRATION</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Admin workspace</h1><p className="mt-2 text-sm text-slate-600">Choose an administration workspace.</p></header>
    <div className="grid gap-4 sm:grid-cols-2">{items.map(item => <Link key={item.href} href={item.href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <item.icon className="h-8 w-8 text-blue-700" /><h2 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p><span className="mt-5 inline-flex text-sm font-semibold text-blue-700">Open workspace →</span>
    </Link>)}</div>
  </main>;
}
