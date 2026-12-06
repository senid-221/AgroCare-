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
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Dictionary } from '@/lib/i18n';
import type { UserRole } from '@/lib/types';
import { AgroCareOnboarding } from './AgroCareOnboarding';

interface LoginPortalViewProps {
  dict: Dictionary;
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  onChangeDistrict: (district: string) => void;
  onSignIn: (selectedRole: UserRole, identifier: string, fullName: string) => void;
}

type AuthMode = 'signin' | 'signup';

interface SuccessPopupState {
  mode: AuthMode;
  name: string;
  role: UserRole;
  identifier: string;
  district?: string;
}

const FIELD_CLASS = 'min-h-[48px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] pr-4 pl-12 text-base text-[#0F172A] outline-none transition-colors placeholder:text-[#9AA5B1] focus:border-[#4EA685]';
const ICON_CLASS = 'pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#757575]';
const SUBMIT_CLASS = 'inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#4EA685] px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-[#449375] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4EA685]';

function AgroCareMark() {
  return (
    <div className="flex min-h-14 items-center justify-center">
      <img
        src="/agrocare-logo(1).webp"
        alt="AgroCare"
        width={240}
        height={96}
        className="h-auto max-h-16 w-auto max-w-[220px] object-contain object-center"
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
  );
}

function SwapLink({ label, question, onClick }: { label: string; question: string; onClick: () => void }) {
  return (
    <p className="mt-4 text-xs text-[#757575]">
      <span>{question} </span>
      <b onClick={onClick} className="cursor-pointer font-semibold text-[#4EA685] hover:underline">
        {label}
      </b>
    </p>
  );
}

export function LoginPortalView({
  dict,
  role,
  onChangeRole,
  onChangeDistrict,
  onSignIn,
}: LoginPortalViewProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupIdentifier, setSignupIdentifier] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successPopup, setSuccessPopup] = useState<SuccessPopupState | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [professionalType, setProfessionalType] = useState<'agronomist' | 'veterinarian'>('agronomist');
  const [qualification, setQualification] = useState('');
  const [institution, setInstitution] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [noticeMessage, setNoticeMessage] = useState('');
  const [agrovetStep, setAgrovetStep] = useState(0);

  const isSignUp = authMode === 'signup';

  const roles: Array<{ id: UserRole; label: string }> = [
    { id: 'farmer', label: dict.roles.farmer },
    { id: 'umworozi', label: dict.roles.umworozi },
    { id: 'agronome', label: 'AgroVet' },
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
    setAgrovetStep(0);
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
      className={`agro-auth ${isSignUp ? 'is-sign-up' : 'is-sign-in'}`}
    >
      {/* FORMS — the active card scales in after the gradient panel has slid over */}
      <div className="agro-auth-forms">
        {/* SIGN UP lives in the left column, matching the reference pen */}
        <div className="agro-auth-col sign-up">
          <div className="agro-auth-form-wrapper">
            <form className="agro-auth-form is-sign-up" onSubmit={handleSignUpSubmit} noValidate>
              <AgroCareMark />
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">{dict.login.signupTitle}</h1>
              <p className="mt-1 text-sm text-[#757575]">{dict.login.signupSubtitle}</p>

              <div className="mt-5">
                <div className="mb-1.5 text-left text-xs font-medium text-[#757575]">{dict.login.rolePrompt}</div>
                <div role="group" aria-label="User role" className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFEFEF] p-1">
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectRole(r.id)}
                      className={`min-h-[38px] rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                        role === r.id ? 'bg-[#4EA685] text-white' : 'text-[#757575] hover:text-[#0F172A]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="signup-fullname" className="sr-only">{dict.login.fullNameLabel}</label>
                <User className={ICON_CLASS} strokeWidth={1.85} />
                <input
                  id="signup-fullname"
                  type="text"
                  required
                  autoComplete="name"
                  suppressHydrationWarning
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={dict.login.fullNamePlaceholder}
                  className={FIELD_CLASS}
                />
              </div>

              {role === 'agronome' && agrovetStep < 2 && (
                <section className="space-y-3 rounded-xl bg-[#F2F7F4] p-3.5 text-left" aria-labelledby="agrovet-form-title">
                  <div>
                    <h2 id="agrovet-form-title" className="text-sm font-bold text-[#0F172A]">AgroVet · Umwirondoro w’umwuga</h2>
                    <p className="mt-1 text-xs text-[#757575]">Uzuza intambwe ebyiri ngufi. Konti izafungurwa nyuma yo kwemezwa na Admin.</p>
                    <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#334155]">
                      <span>Intambwe {agrovetStep + 1} kuri 3</span><span>{agrovetStep === 0 ? 'Umwirondoro' : agrovetStep === 1 ? 'Ibyangombwa' : 'Konti yawe'}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#DCE7E0]"><div className="h-full rounded-full bg-[#4EA685] transition-all" style={{ width: agrovetStep === 0 ? '33.33%' : agrovetStep === 1 ? '66.66%' : '100%' }} /></div>
                  </div>
                  {agrovetStep === 0 ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-type">Umwuga</label>
                        <select id="agrovet-type" value={professionalType} onChange={(e) => setProfessionalType(e.target.value as 'agronomist' | 'veterinarian')} className="mt-1 min-h-[44px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] px-3 text-sm outline-none focus:border-[#4EA685]">
                          <option value="agronomist">Agronomist</option><option value="veterinarian">Veterinarian</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-qualification">Impamyabumenyi / Qualification</label>
                        <input id="agrovet-qualification" value={qualification} onChange={(e) => setQualification(e.target.value)} required className="mt-1 min-h-[44px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] px-3 text-sm outline-none focus:border-[#4EA685]" placeholder="Urugero: Diploma in Agriculture / Veterinary Medicine" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-institution">Ishuri / Institution</label>
                        <input id="agrovet-institution" value={institution} onChange={(e) => setInstitution(e.target.value)} required className="mt-1 min-h-[44px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] px-3 text-sm outline-none focus:border-[#4EA685]" placeholder="Izina ry’ishuri wizeho" />
                      </div>
                      <button type="button" onClick={() => {
                        if (!qualification.trim() || !institution.trim()) { setErrorMessage('Andika impamyabumenyi n’izina ry’ishuri mbere yo gukomeza.'); return; }
                        setErrorMessage(''); setAgrovetStep(1);
                      }} className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#4EA685] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#449375]">Next <ArrowRight className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[#0F172A]" htmlFor="agrovet-registration">License / Reg. No.</label>
                          <input id="agrovet-registration" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] px-2 text-sm outline-none focus:border-[#4EA685]" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#0F172A]" htmlFor="agrovet-experience">Experience (years)</label>
                          <input id="agrovet-experience" type="number" min="0" max="60" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-lg border-2 border-white bg-[#EFEFEF] px-2 text-sm outline-none focus:border-[#4EA685]" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0F172A]" htmlFor="agrovet-proof">Icyemezo cy’umwuga (PDF, JPG, PNG · max 4 MB)</label>
                        <input id="agrovet-proof" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setProofFile(e.target.files?.[0] || null)} required className="mt-1 block w-full text-xs text-[#334155] file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:font-semibold" />
                        {proofFile && <p className="mt-1 text-xs text-[#166534]">{proofFile.name}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => { setErrorMessage(''); setAgrovetStep(0); }} className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155]"><ArrowLeft className="h-4 w-4" /> Back</button>
                        <button type="button" onClick={() => {
                          if (!proofFile) { setErrorMessage('Ongeraho icyemezo cyawe mbere yo gukomeza.'); return; }
                          if (proofFile.size > 4 * 1024 * 1024) { setErrorMessage('Icyemezo nt kigomba kurenza 4 MB.'); return; }
                          const years = Number(experienceYears);
                          if (!Number.isInteger(years) || years < 0 || years > 60) { setErrorMessage('Andika imyaka y’uburambe iri hagati ya 0 na 60.'); return; }
                          setErrorMessage(''); setAgrovetStep(2);
                        }} className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#4EA685] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#449375]">Next <ArrowRight className="h-4 w-4" /></button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {role === 'agronome' && agrovetStep === 2 && (
                <div className="space-y-3">
                <div className="rounded-xl bg-[#F2F7F4] p-3 text-left">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#334155]"><span>Intambwe 3 kuri 3</span><span>Konti yawe</span></div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#DCE7E0]"><div className="h-full w-full rounded-full bg-[#4EA685]" /></div>
                  <p className="mt-2 text-xs text-[#64748B]">Andika email cyangwa telefone n’ijambo ry’ibanga kugira ngo wohereze ubusabe bwawe.</p>
                </div>
                <button type="button" onClick={() => { setErrorMessage(''); setAgrovetStep(1); }} className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155]"><ArrowLeft className="h-4 w-4" /> Back</button>
                </div>
              )}
              {(role !== 'agronome' || agrovetStep === 2) && (
                <>
                                <div className="input-group">
                                  <label htmlFor="signup-identifier" className="sr-only">{dict.login.identifierLabel}</label>
                                  <Mail className={ICON_CLASS} strokeWidth={1.85} />
                                  <input
                                    id="signup-identifier"
                                    type="text"
                                    required
                                    autoComplete="username"
                                    suppressHydrationWarning
                                    value={signupIdentifier}
                                    onChange={(e) => setSignupIdentifier(e.target.value)}
                                    placeholder={dict.login.identifierPlaceholder}
                                    className={FIELD_CLASS}
                                  />
                                </div>
                  
                                <div className="input-group">
                                  <label htmlFor="signup-password" className="sr-only">{dict.login.passwordLabel}</label>
                                  <Lock className={ICON_CLASS} strokeWidth={1.85} />
                                  <input
                                    id="signup-password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    suppressHydrationWarning
                                    value={signupPassword}
                                    onChange={(e) => setSignupPassword(e.target.value)}
                                    placeholder="••••••"
                                    className={`${FIELD_CLASS} pr-12`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword}
                                    className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#757575] hover:bg-[#E4E4E7]"
                                  >
                                    {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={1.85} /> : <Eye className="h-5 w-5" strokeWidth={1.85} />}
                                  </button>
                                </div>
                </>
              )}

              {noticeMessage && <p role="status" className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-3 text-left text-sm font-medium text-[#166534]">{noticeMessage}</p>}
              {errorMessage && <p role="alert" className="text-sm font-medium text-[#B91C1C]">{errorMessage}</p>}

              {(role !== 'agronome' || agrovetStep === 2) && (
                <button type="submit" className={SUBMIT_CLASS}>
                  <span>{role === 'agronome' ? 'Ohereza ubusabe bwa AgroVet' : dict.login.createAccountBtn}</span><ArrowRight className="h-5 w-5" strokeWidth={2} />
                </button>
              )}

              <SwapLink
                question={dict.login.noAccountPrompt}
                label={dict.login.signinTab}
                onClick={() => switchMode('signin')}
              />
            </form>
          </div>
        </div>

        {/* SIGN IN lives in the right column */}
        <div className="agro-auth-col sign-in">
          <div className="agro-auth-form-wrapper">
            <form className="agro-auth-form is-sign-in" onSubmit={handleSignInSubmit} noValidate>
              <AgroCareMark />
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">{dict.login.title}</h1>
              <p className="mt-1 text-sm text-[#757575]">{dict.login.subtitle}</p>

              <div className="input-group">
                <label htmlFor="login-identifier" className="sr-only">{dict.login.identifierLabel}</label>
                <Mail className={ICON_CLASS} strokeWidth={1.85} />
                <input
                  id="login-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  suppressHydrationWarning
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={dict.login.identifierPlaceholder}
                  className={FIELD_CLASS}
                />
              </div>

              <div className="input-group">
                <label htmlFor="login-password" className="sr-only">{dict.login.passwordLabel}</label>
                <Lock className={ICON_CLASS} strokeWidth={1.85} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  suppressHydrationWarning
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className={`${FIELD_CLASS} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword}
                  className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#757575] hover:bg-[#E4E4E7]"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={1.85} /> : <Eye className="h-5 w-5" strokeWidth={1.85} />}
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => setShowForgotHelp((prev) => !prev)}
                  className="min-h-[36px] text-right font-semibold text-[#4EA685] hover:underline whitespace-nowrap"
                >
                  {dict.login.forgotPassword}
                </button>
              </div>

              {showForgotHelp && (
                <p className="rounded-xl bg-[#EFEFEF] px-3.5 py-2.5 text-left text-sm text-[#757575]">{dict.login.forgotHelp}</p>
              )}

              {noticeMessage && <p role="status" className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-3 text-left text-sm font-medium text-[#166534]">{noticeMessage}</p>}
              {errorMessage && <p role="alert" className="text-sm font-medium text-[#B91C1C]">{errorMessage}</p>}

              <button type="submit" className={SUBMIT_CLASS}>
                <span>{dict.login.signInBtn}</span>
                <ArrowRight className="h-5 w-5" strokeWidth={2} />
              </button>

              <SwapLink
                question={dict.login.noAccountPrompt}
                label={dict.login.signupTab}
                onClick={() => switchMode('signup')}
              />
            </form>
          </div>
        </div>
      </div>

      {/* CONTENT — swaps sides with the gradient panel */}
      <div className="agro-auth-content">
        <div className="agro-auth-text sign-in">
          <h2>{dict.login.overlaySigninTitle}</h2>
          <p className="max-w-[26rem] text-sm leading-relaxed">{dict.login.overlaySigninDesc}</p>
          <div className="agro-auth-marks mt-5">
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
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/70 bg-white/15 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#4EA685]"
          >
            <span>{dict.login.overlaySigninAction}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>
          <p className="mt-6 text-[11px] font-medium">{dict.login.republicLabel} · {dict.login.ministryLabel}</p>
        </div>

        <div className="agro-auth-text sign-up">
          <h2>{dict.login.overlaySignupTitle}</h2>
          <p className="max-w-[26rem] text-sm leading-relaxed">{dict.login.overlaySignupDesc}</p>
          <div className="agro-auth-marks mt-5">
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
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/70 bg-white/15 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#4EA685]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>{dict.login.overlaySignupAction}</span>
          </button>
          <p className="mt-6 text-[11px] font-medium">{dict.login.republicLabel} · {dict.login.ministryLabel}</p>
        </div>
      </div>

      {/* Role-specific profile form is required after a new registration. */}
      {showOnboarding && successPopup && (
        <AgroCareOnboarding
          role={successPopup.role}
          initialDistrict=""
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

              <p className="mt-1.5 text-base font-semibold text-[#4EA685]">
                {successPopup.name} · {dict.roles[successPopup.role]}
              </p>

              <p className="mt-2 text-sm text-[#757575]">{dict.login.successPreparingDesc}</p>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.4, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-[#4EA685]"
                />
              </div>

              <button
                type="button"
                onClick={handleCompleteNow}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#4EA685] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#449375]"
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
