'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';

export function AdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.error || 'Unable to verify administrator access.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Connection failed. Please check your internet and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#071B2B] px-4 py-10 text-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -bottom-48 -right-32 h-[34rem] w-[34rem] rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-white shadow-[0_32px_100px_rgba(0,0,0,.35)] md:min-h-[620px] md:grid-cols-[1fr_1.05fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B493D] via-[#0D6550] to-[#0B3440] p-10 text-white md:flex">
          <div aria-hidden="true" className="absolute -right-24 top-24 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-10 top-40 h-44 w-44 rounded-full border border-white/10" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-white/20">
              <Image src="/agrocare-logo(1).webp" alt="AgroCare logo" width={56} height={56} priority className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-wide">AgroCare</p>
              <p className="text-xs text-emerald-100/75">Agriculture intelligence platform</p>
            </div>
          </div>

          <div className="relative z-10 max-w-sm">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-50">
              <ShieldCheck className="h-4 w-4" /> SECURE ADMIN ACCESS
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight">Manage AgroCare with confidence.</h1>
            <p className="mt-5 text-sm leading-7 text-emerald-50/80">
              A dedicated workspace for administration, professional reviews and research management.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-emerald-100/65">
            <span>AgroCare Administration</span>
            <span>Protected workspace</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 md:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700">
              <ArrowLeft className="h-4 w-4" /> Back to AgroCare
            </Link>

            <div className="mb-8 md:hidden">
              <div className="mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
                <Image src="/agrocare-logo(1).webp" alt="AgroCare logo" width={56} height={56} priority className="h-full w-full object-contain" />
              </div>
              <p className="text-sm font-bold tracking-wide text-emerald-700">AGROCARE ADMINISTRATION</p>
            </div>

            <div className="mb-8">
              <div className="mb-4 hidden h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 md:flex">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Administrator portal</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#102A3A]">Welcome back</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Sign in with your authorized AgroCare administrator account.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="admin-identifier" className="mb-2 block text-sm font-semibold text-slate-700">Admin email or phone</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder="Enter your admin email or phone"
                    className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                  />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

              <button type="submit" disabled={loading} className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#087A59] px-5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-[#06664B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Verifying access…' : 'Sign in to Admin Dashboard'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-8 flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
              <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <p>This portal is restricted to approved administrators. Regular farmer, livestock keeper and AgroVet accounts cannot access it.</p>
            </div>
            <p className="mt-8 text-center text-[11px] text-slate-400">© 2026 AgroCare · Secure administration</p>
          </div>
        </section>
      </div>
    </main>
  );
}
