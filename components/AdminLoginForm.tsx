'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import styles from './AdminLoginForm.module.css';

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
    <main className={styles.page}>
      <div className={styles.layout}>
        <section className={styles.formSide} aria-label="Administrator sign in">
          <div className={styles.form}>
            <Link href="/" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to AgroCare
            </Link>

            <div className={styles.logoRow}>
              <div className={styles.logoFrame}>
                <Image
                  src="/agrocare-logo(1).webp"
                  alt="AgroCare logo"
                  width={58}
                  height={58}
                  priority
                />
              </div>
              <div>
                <p className={styles.brandName}>AgroCare</p>
                <p className={styles.brandCaption}>Administrator portal</p>
              </div>
            </div>

            <p className={styles.eyebrow}>Secure admin access</p>
            <h1 className={styles.heading}>Welcome back</h1>
            <p className={styles.subheading}>
              Sign in with your authorized AgroCare administrator account to
              manage the platform and research workspace.
            </p>

            <form onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="admin-identifier">
                  Admin email
                </label>
                <div className={styles.inputWrap}>
                  <Mail className={styles.fieldIcon} aria-hidden="true" />
                  <input
                    id="admin-identifier"
                    className={styles.input}
                    type="email"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder="Enter your admin email"
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="admin-password">
                  Password
                </label>
                <div className={styles.inputWrap}>
                  <LockKeyhole className={styles.fieldIcon} aria-hidden="true" />
                  <input
                    id="admin-password"
                    className={styles.input}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className={styles.visibility}
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && <p role="alert" className={styles.error}>{error}</p>}

              <button type="submit" disabled={loading} className={styles.submit}>
                {loading ? 'Verifying access…' : 'Sign in to Admin Dashboard'}
                {!loading && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </form>

            <div className={styles.security}>
              <ShieldCheck className={styles.securityIcon} aria-hidden="true" />
              <span>
                This secure portal is restricted to approved administrators.
                Farmer, livestock keeper and AgroVet accounts cannot access it.
              </span>
            </div>
            <p className={styles.footer}>© 2026 AgroCare · Secure administration</p>
          </div>
        </section>

        <section className={styles.brandSide} aria-label="AgroCare welcome">
          <div className={styles.brandContent}>
            <div className={styles.brandLogo}>
              <Image
                src="/agrocare-logo(1).webp"
                alt="AgroCare logo"
                width={94}
                height={94}
                priority
              />
            </div>
            <p className={styles.brandEyebrow}>
              <ShieldCheck size={14} aria-hidden="true" />
              PROTECTED ADMIN WORKSPACE
            </p>
            <h2 className={styles.brandHeading}>Welcome to AgroCare</h2>
            <p className={styles.brandText}>
              Intelligent agriculture support, professional services and
              research management — all in one secure workspace.
            </p>
          </div>
          <p className={styles.brandFoot}>
            AGROCARE ADMINISTRATION · AUTHORIZED ACCESS ONLY
          </p>
        </section>
      </div>
    </main>
  );
}
