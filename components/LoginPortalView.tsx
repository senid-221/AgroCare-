'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  User,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RWANDA_DISTRICTS } from '@/lib/agronomy-engine';
import type { Dictionary } from '@/lib/i18n';
import type { UserRole } from '@/lib/types';
import { AgroCareOnboarding } from './AgroCareOnboarding';

interface LoginPortalViewProps {
  dict: Dictionary;
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  selectedDistrict: string;
  onChangeDistrict: (district: string) => void;
  effectiveOffline: boolean;
  onToggleForcedOffline: () => void;
  onSignIn: (selectedRole: UserRole, identifier: string, fullName: string) => void;
  onContinueOffline: () => void;
}

type AuthMode = 'signin' | 'signup';

interface SuccessPopupState {
  mode: AuthMode;
  name: string;
  role: UserRole;
  identifier: string;
  district?: string;
}

export function LoginPortalView({
  dict,
  role,
  onChangeRole,
  selectedDistrict,
  onChangeDistrict,
  effectiveOffline,
  onToggleForcedOffline,
  onSignIn,
  onContinueOffline,
}: LoginPortalViewProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupIdentifier, setSignupIdentifier] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupDistrict, setSignupDistrict] = useState(selectedDistrict || 'Musanze');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successPopup, setSuccessPopup] = useState<SuccessPopupState | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [signupDistrictSearch, setSignupDistrictSearch] = useState('');
  const [professionalType, setProfessionalType] = useState<'agronomist' | 'veterinarian'>('agronomist');
  const [qualification, setQualification] = useState('');
  const [institution, setInstitution] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [noticeMessage, setNoticeMessage] = useState('');

  const isSignUp = authMode === 'signup';

  const roles: Array<{ id: UserRole; label: string }> = [
    { id: 'farmer', label: dict.roles.farmer },
    { id: 'umworozi', label: dict.roles.umworozi },
    { id: 'agronome', label: dict.roles.agronome },
  ];

  useEffect(() => {
    if (!successPopup) return;
    const timer = window.setTimeout(() => {
      if (successPopup.mode === 'signup') {
        setShowOnboarding(true);
        return;
      }
      if (successPopup.district) onChangeDistrict(successPopup.district);
      onSignIn(successPopup.role, successPopup.identifier, successPopup.name);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [successPopup, onChangeDistrict, onSignIn]);

  const handleCompleteNow = () => {
    if (!successPopup) return;
    if (successPopup.mode === 'signup') {
      setShowOnboarding(true);
      return;
    }
    if (successPopup.district) onChangeDistrict(successPopup.district);
    onSignIn(successPopup.role, successPopup.identifier, successPopup.name);
  };

  const handleSelectRole = (nextRole: UserRole) => {
    onChangeRole(nextRole);
    setErrorMessage('');
  };

  const switchMode = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setNoticeMessage('');
    setErrorMessage('');
    setShowForgotHelp(false);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = identifier.trim();
    if (!trimmedId || !password.trim()) {
      setErrorMessage(dict.login.validationError);
      return;
    }
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ identifier: trimmedId, password }),
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        setErrorMessage(data.error || dict.login.invalidCredentialsError);
        return;
      }
      setErrorMessage('');
      if (data.approvalPending) {
        setNoticeMessage('Konti yawe ya AgroVet iracyasuzumwa na Admin. Uzabona dashboard yawe nyuma yo kwemezwa.');
        return;
      }
      if (data.onboardingRequired) {
        // Resume the required onboarding instead of opening the app.
        setSuccessPopup({
          mode: 'signup',
          name: data.user.fullName,
          role: data.user.role,
          identifier: data.user.identifier,
          district: data.user.district,
        });
        setShowOnboarding(true);
        return;
      }
      setSuccessPopup({
        mode: 'signin',
        name: data.user.fullName,
        role: data.user.role,
        identifier: data.user.identifier,
        district: data.user.district,
      });
    } catch {
      setErrorMessage('Unable to sign in. Check your connection and try again.');
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanId = signupIdentifier.trim();
    if (!cleanName || !cleanId || signupPassword.length < 8) {
      setErrorMessage('Complete all fields and use a password with at least 8 characters.');
      return;
    }
    if (role === 'agronome' && (!qualification.trim() || !institution.trim() || !proofFile)) {
      setErrorMessage('AgroVet: hitamo umwuga, andika amashuri n’impamyabumenyi, wongereho icyemezo cyawe (PDF/JPG/PNG).');
      return;
    }
    if (proofFile && proofFile.size > 4 * 1024 * 1024) {
      setErrorMessage('Icyemezo nt kigomba kurenza 4 MB.');
      return;
    }
    try {
      const proofBase64 = role === 'agronome' && proofFile
        ? await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Unable to read proof file'));
            reader.readAsDataURL(proofFile);
          })
        : '';
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          fullName: cleanName,
          identifier: cleanId,
          password: signupPassword,
          role,
          district: signupDistrict,
          ...(role === 'agronome' ? {
            professionalType, qualification, institution, registrationNumber,
            experienceYears: Number(experienceYears), proofFileName: proofFile?.name,
            proofMimeType: proofFile?.type, proofBase64,
          } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        setErrorMessage(data.error || 'Unable to create your account.');
        return;
      }
      setIdentifier(cleanId);
      setPassword('');
      setErrorMessage('');
      if (data.approvalPending) {
        setNoticeMessage('Ubusabe bwawe bwa AgroVet bwoherejwe neza. Admin azabanza gusuzuma ibyangombwa byawe; dashboard izafunguka umaze kwemezwa.');
        setAuthMode('signin');
        return;
      }
      setSuccessPopup({
        mode: 'signup',
        name: data.user.fullName,
        role: data.user.role,
        identifier: data.user.identifier,
        district: data.user.district,
      });
      setShowOnboarding(true);
    } catch {
      setErrorMessage('Registration failed. Check your connection and try again.');
    }
  };

  return (
    <div
      id="login"
      className="flex min-h-[calc(100vh-140px)] flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10"
    >
      <div className="w-full max-w-[460px] overflow-hidden rounded-3xl border border-[#0F172A]/10 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)] md:grid md:max-w-[920px] md:grid-cols-2">
        {/* Form Panel — glides smoothly between left (Sign In) and right (Sign Up) on desktop */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`p-6 sm:p-8 md:p-9 ${isSignUp ? 'md:order-2' : 'md:order-1'}`}
        >
          {/* Official AgroCare wordmark shared by Sign In and Sign Up */}
          <div className="flex min-h-14 items-center justify-center">
            <img
              src="/agrocare-logo(1).webp"
              alt="AgroCare"
              width={240}
              height={96}
              className="h-auto max-h-16 w-auto max-w-[240px] object-contain object-center"
              fetchPriority="high"
              onError={(event) => {
                const image = event.currentTarget;
                image.onerror = null;
                image.src = '/icon.svg';
                image.className = 'h-12 w-12 shrink-0 object-contain';
                image.alt = 'AgroCare';
              }}
            />
          </div>

          {/* Fluid Sliding Sign In / Sign Up Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mt-4 grid grid-cols-2 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] p-1"
          >
            {(
              [
                { id: 'signin', label: dict.login.signinTab },
                { id: 'signup', label: dict.login.signupTab },
              ] as Array<{ id: AuthMode; label: string }>
            ).map((tab) => {
              const active = authMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchMode(tab.id)}
                  className={`relative z-10 min-h-[40px] rounded-full px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#00549E]' : 'text-[#4C5A67] hover:text-[#0F172A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.75 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.1)]"
                    />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Role Quick-Select Tabs */}
          <div className="mt-5">
            <div className="mb-1.5 text-xs font-medium text-[#4C5A67]">{dict.login.rolePrompt}</div>
            <div
              role="group"
              aria-label="User role"
              className="grid grid-cols-3 gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  disabled={false}
                  onClick={() => handleSelectRole(r.id)}
                  className={`min-h-[38px] rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm ${
                    role === r.id
                      ? 'bg-[#00549E] text-white shadow-xs'
                      : 'text-[#4C5A67] hover:text-[#0F172A]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Animated Sliding Form Area */}
          <div className="mt-4 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {!isSignUp ? (
                <motion.form
                  key="signin-form"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onSubmit={handleSignInSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                      {dict.login.title}
                    </h1>
                    <p className="mt-1 text-sm text-[#4C5A67]">{dict.login.subtitle}</p>
                  </div>

                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {dict.login.identifierLabel}
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                        strokeWidth={1.85}
                      />
                      <input
                        id="login-identifier"
                        type="text"
                        autoComplete="username"
                        suppressHydrationWarning
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={dict.login.identifierPlaceholder}
                        className="min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-4 pl-11 text-base text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {dict.login.passwordLabel}
                    </label>
                    <div className="relative mt-1.5">
                      <Lock
                        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                        strokeWidth={1.85}
                      />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        suppressHydrationWarning
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••"
                        className="min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-12 pl-11 text-base text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword}
                        className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" strokeWidth={1.85} />
                        ) : (
                          <Eye className="h-5 w-5" strokeWidth={1.85} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={onToggleForcedOffline}
                      aria-pressed={effectiveOffline}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                        effectiveOffline
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'text-[#4C5A67] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                      }`}
                    >
                      <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.85} />
                      <span>{dict.connectivity.offlineMode}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowForgotHelp((prev) => !prev)}
                      className="min-h-[36px] text-right font-medium text-[#00549E] hover:underline whitespace-nowrap"
                    >
                      {dict.login.forgotPassword}
                    </button>
                  </div>

                  {showForgotHelp && (
                    <p className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#4C5A67]">
                      {dict.login.forgotHelp}
                    </p>
                  )}

                  {noticeMessage && <p role="status" className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-3 text-sm font-medium text-[#166534]">{noticeMessage}</p>}

                  {errorMessage && (
                    <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#00549E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#00427D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00549E]"
                  >
                    <span>{dict.login.signInBtn}</span>
                    <ArrowRight className="h-5 w-5" strokeWidth={2} />
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="signup-form"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onSubmit={handleSignUpSubmit}
                  noValidate
                  className="space-y-3.5"
                >
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                      {dict.login.signupTitle}
                    </h1>
                    <p className="mt-1 text-sm text-[#4C5A67]">{dict.login.signupSubtitle}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="signup-fullname"
                        className="block text-sm font-medium text-[#0F172A]"
                      >
                        {dict.login.fullNameLabel}
                      </label>
                      <div className="relative mt-1.5">
                        <User
                          className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                          strokeWidth={1.85}
                        />
                        <input
                          id="signup-fullname"
                          type="text"
                          autoComplete="name"
                          suppressHydrationWarning
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={dict.login.fullNamePlaceholder}
                          className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-3 pl-11 text-base text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="signup-district"
                        className="block text-sm font-medium text-[#0F172A]"
                      >
                        {dict.login.districtLabel}
                      </label>
                      <div className="mt-1.5 space-y-2">
                        <input
                          type="search"
                          aria-label="Shakisha Akarere"
                          value={signupDistrictSearch}
                          onChange={(e) => setSignupDistrictSearch(e.target.value)}
                          placeholder="Shakisha Akarere..."
                          className="min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] outline-none focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15"
                        />
                        <div className="relative">
                          <MapPin
                            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                            strokeWidth={1.85}
                          />
                          <select
                            id="signup-district"
                            value={signupDistrict}
                            onChange={(e) => setSignupDistrict(e.target.value)}
                            className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-3 pl-10 text-base text-[#0F172A] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                          >
                            {RWANDA_DISTRICTS.filter((d) => d.toLowerCase().includes(signupDistrictSearch.toLowerCase())).map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {role === 'agronome' && (
                    <section className="space-y-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5">
                      <div>
                        <h2 className="text-sm font-bold text-[#0F172A]">AgroVet · Umwirondoro w’umwuga</h2>
                        <p className="mt-1 text-xs text-[#475569]">Hitamo umwuga wawe, utange ibyangombwa. Konti izafungurwa nyuma yo kwemezwa na Admin.</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-type">Umwuga</label>
                        <select id="agrovet-type" value={professionalType} onChange={(e) => setProfessionalType(e.target.value as 'agronomist' | 'veterinarian')} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm">
                          <option value="agronomist">Agronomist</option>
                          <option value="veterinarian">Veterinarian</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-qualification">Impamyabumenyi / Qualification</label>
                        <input id="agrovet-qualification" value={qualification} onChange={(e) => setQualification(e.target.value)} required className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm" placeholder="Urugero: Diploma in Agriculture / Veterinary Medicine" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-institution">Ishuri / Institution</label>
                        <input id="agrovet-institution" value={institution} onChange={(e) => setInstitution(e.target.value)} required className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm" placeholder="Izina ry’ishuri wizeho" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[#0F172A]" htmlFor="agrovet-registration">License / Reg. No.</label>
                          <input id="agrovet-registration" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-2 text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#0F172A]" htmlFor="agrovet-experience">Experience (years)</label>
                          <input id="agrovet-experience" type="number" min="0" max="60" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-2 text-sm" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-proof">Icyemezo cy’umwuga (PDF, JPG, PNG · max 4 MB)</label>
                        <input id="agrovet-proof" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setProofFile(e.target.files?.[0] || null)} required className="mt-1 block w-full text-xs text-[#334155] file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:font-semibold" />
                        {proofFile && <p className="mt-1 text-xs text-[#166534]">{proofFile.name}</p>}
                      </div>
                    </section>
                  )}

                  <div>
                    <label
                      htmlFor="signup-identifier"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {dict.login.identifierLabel}
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                        strokeWidth={1.85}
                      />
                      <input
                        id="signup-identifier"
                        type="text"
                        autoComplete="username"
                        suppressHydrationWarning
                        value={signupIdentifier}
                        onChange={(e) => setSignupIdentifier(e.target.value)}
                        placeholder={dict.login.identifierPlaceholder}
                        className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-4 pl-11 text-base text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-sm font-medium text-[#0F172A]"
                    >
                      {dict.login.passwordLabel}
                    </label>
                    <div className="relative mt-1.5">
                      <Lock
                        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                        strokeWidth={1.85}
                      />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        suppressHydrationWarning
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="••••••"
                        className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-12 pl-11 text-base text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#00549E] focus:ring-2 focus:ring-[#00549E]/15 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword}
                        className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" strokeWidth={1.85} />
                        ) : (
                          <Eye className="h-5 w-5" strokeWidth={1.85} />
                        )}
                      </button>
                    </div>
                  </div>

                  {errorMessage && (
                    <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#00549E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#00427D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00549E]"
                  >
                    <span>{dict.login.createAccountBtn}</span>
                    <ArrowRight className="h-5 w-5" strokeWidth={2} />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Desktop Sliding Institutional Overlay Panel */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`hidden md:flex flex-col justify-start bg-[#00549E] p-10 text-white ${
            isSignUp ? 'md:order-1' : 'md:order-2'
          }`}
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 15%, rgba(255,255,255,0.16), transparent 48%), radial-gradient(circle at 15% 90%, rgba(21,128,61,0.32), transparent 50%)',
          }}
        >
          <div className="flex flex-col items-start gap-3">
            <div className="text-xs font-semibold tracking-wider text-white/85 uppercase">
              {dict.login.ministryLabel}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <img
                src="https://cdn.brandfetch.io/id9kLayhi7/w/400/h/400/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1791065780136"
                alt="MINAGRI — Ministry of Agriculture and Animal Resources"
                className="h-14 w-14 rounded-lg bg-white p-1.5 object-contain"
                loading="eager"
                referrerPolicy="no-referrer"
              />
              <img
                src="https://www.minagri.gov.rw/fileadmin/user_upload/Minagri/Icons_and_Logo/RAB_Logo.png"
                alt="RAB — Rwanda Agriculture and Animal Resources Development Board"
                className="h-14 w-auto max-w-[150px] rounded-lg bg-white px-2 py-1 object-contain"
                loading="eager"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={authMode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="mt-10 space-y-5"
            >
              <h2 className="text-3xl leading-tight font-bold tracking-tight">
                {isSignUp ? dict.login.overlaySignupTitle : dict.login.overlaySigninTitle}
              </h2>
              <p className="text-base leading-relaxed text-white/85">
                {isSignUp ? dict.login.overlaySignupDesc : dict.login.overlaySigninDesc}
              </p>

              <button
                type="button"
                onClick={() => switchMode(isSignUp ? 'signin' : 'signup')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/60 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#00549E]"
              >
                {isSignUp && <ArrowLeft className="h-4 w-4" strokeWidth={2} />}
                <span>
                  {isSignUp ? dict.login.overlaySignupAction : dict.login.overlaySigninAction}
                </span>
                {!isSignUp && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
              </button>
            </motion.div>
          </AnimatePresence>

          <div className="mt-auto border-t border-white/15 pt-4 text-xs text-white/80">
            {dict.login.republicLabel} · {dict.login.ministryLabel}
          </div>
        </motion.div>
      </div>

      {/* Below-card quick offline entry */}
      <div className="mt-5 flex flex-col items-center gap-2 text-center">
        <div className="text-sm text-[#4C5A67]">
          {dict.login.noAccountPrompt}{' '}
          <button
            type="button"
            onClick={onContinueOffline}
            className="font-semibold text-[#00549E] hover:underline"
          >
            {dict.login.quickOfflineLink}
          </button>
        </div>
      </div>

      {/* Role-specific profile form is required after a new registration. */}
      {showOnboarding && successPopup && (
        <AgroCareOnboarding
          role={successPopup.role}
          initialDistrict={successPopup.district || signupDistrict}
          onComplete={() => {
            if (successPopup.district) onChangeDistrict(successPopup.district);
            onSignIn(successPopup.role, successPopup.identifier, successPopup.name);
            setShowOnboarding(false);
          }}
        />
      )}

      {/* Animated Login / Sign Up Success Popup before entering the workspace */}
      <AnimatePresence>
        {successPopup && !showOnboarding && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-success-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-full max-w-sm rounded-3xl border border-[#E2E8F0] bg-white p-7 text-center shadow-[0_24px_60px_rgba(15,23,42,0.22)]"
            >
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.65 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 0.7, repeat: 2, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full bg-[#15803D]/25"
                />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                  className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]"
                >
                  <CheckCircle2 className="h-9 w-9" strokeWidth={2.2} />
                </motion.div>
              </div>

              <h2 id="auth-success-title" className="mt-4 text-2xl font-bold text-[#0F172A]">
                {successPopup.mode === 'signup'
                  ? dict.login.successSignupTitle
                  : dict.login.successSigninTitle}
              </h2>

              <p className="mt-1.5 text-base font-semibold text-[#00549E]">
                {successPopup.name} · {dict.roles[successPopup.role]}
              </p>

              <p className="mt-2 text-sm text-[#4C5A67]">{dict.login.successPreparingDesc}</p>

              {/* Fluid Progress Bar */}
              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.4, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-[#15803D]"
                />
              </div>

              <button
                type="button"
                onClick={handleCompleteNow}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#00549E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00427D]"
              >
                <span>{dict.login.enterAppNow}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
