'use client';

import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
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

interface OnboardingState {
  mode: 'signup';
  name: string;
  role: UserRole;
  identifier: string;
  district?: string;
}

const INPUT_CLASS = 'min-h-12 w-full rounded-2xl border border-[#D2DCEB] bg-[#F7F9FC] px-4 text-[15px] text-[#0B0E14] outline-none transition placeholder:text-[#778397] focus:border-[#1453B8] focus:ring-2 focus:ring-[#1453B8]/15';
const LABEL_CLASS = 'mb-1.5 block text-sm font-bold text-[#182235]';
const BUTTON_CLASS = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1453B8] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#0E3E8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] disabled:cursor-not-allowed disabled:opacity-60';

function AgroCareMark() {
  return (
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
      <img src="/agrocare-logo(1).webp" alt="AgroCare" className="h-10 w-10 object-contain" />
    </div>
  );
}

export function LoginPortalView({
  dict,
  role,
  onChangeRole,
  onChangeDistrict,
  onSignIn,
}: LoginPortalViewProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupIdentifier, setSignupIdentifier] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [onboarding, setOnboarding] = useState<OnboardingState | null>(null);
  const [professionalType, setProfessionalType] = useState<'agronomist' | 'veterinarian'>('agronomist');
  const [qualification, setQualification] = useState('');
  const [institution, setInstitution] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [proofFile, setProofFile] = useState<File | null>(null);

  const isSignUp = authMode === 'signup';
  const roles: Array<{ id: UserRole; label: string }> = [
    { id: 'farmer', label: dict.roles.farmer },
    { id: 'umworozi', label: dict.roles.umworozi },
    { id: 'agronome', label: 'AgroVet' },
  ];

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setAuthMode(nextMode);
    setNoticeMessage('');
    setErrorMessage('');
    setShowForgotHelp(false);
  };

  const handleSignInSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier || !password.trim()) {
      setErrorMessage(dict.login.validationError);
      return;
    }
    setErrorMessage('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ identifier: cleanIdentifier, password }),
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        setErrorMessage(data.error || dict.login.invalidCredentialsError);
        return;
      }
      if (data.approvalPending) {
        setNoticeMessage('Konti yawe ya AgroVet iracyasuzumwa na Admin. Uzabona dashboard yawe nyuma yo kwemezwa.');
        return;
      }
      if (data.onboardingRequired) {
        setOnboarding({
          mode: 'signup',
          name: data.user.fullName,
          role: data.user.role,
          identifier: data.user.identifier,
          district: data.user.district,
        });
        return;
      }
      if (data.user.district) onChangeDistrict(data.user.district);
      onSignIn(data.user.role, data.user.identifier, data.user.fullName);
    } catch {
      setErrorMessage('Unable to sign in. Check your connection and try again.');
    }
  };

  const handleSignUpSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = fullName.trim();
    const cleanIdentifier = signupIdentifier.trim();
    if (!cleanName || !cleanIdentifier || signupPassword.length < 8) {
      setErrorMessage('Uzuza ibisabwa byose. Ijambo ry’ibanga rigomba kugira nibura inyuguti 8.');
      return;
    }
    if (role === 'agronome' && (!qualification.trim() || !institution.trim() || !proofFile)) {
      setErrorMessage('AgroVet: uzuza umwuga, impamyabumenyi n’ishuri, wongereho icyemezo cyawe (PDF/JPG/PNG).');
      return;
    }
    if (role === 'agronome') {
      const years = Number(experienceYears);
      if (!Number.isInteger(years) || years < 0 || years > 60) {
        setErrorMessage('Andika imyaka y’uburambe iri hagati ya 0 na 60.');
        return;
      }
    }
    if (proofFile && proofFile.size > 4 * 1024 * 1024) {
      setErrorMessage('Icyemezo nt kigomba kurenza 4 MB.');
      return;
    }

    setErrorMessage('');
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
          identifier: cleanIdentifier,
          password: signupPassword,
          role,
          ...(role === 'agronome' ? {
            professionalType,
            qualification,
            institution,
            registrationNumber,
            experienceYears: Number(experienceYears),
            proofFileName: proofFile?.name,
            proofMimeType: proofFile?.type,
            proofBase64,
          } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        setErrorMessage(data.error || 'Unable to create your account.');
        return;
      }
      setIdentifier(cleanIdentifier);
      setPassword('');
      if (data.approvalPending) {
        setNoticeMessage('Ubusabe bwawe bwa AgroVet bwoherejwe neza. Admin azabanza gusuzuma ibyangombwa byawe; dashboard izafunguka umaze kwemezwa.');
        setAuthMode('signin');
        return;
      }
      setOnboarding({
        mode: 'signup',
        name: data.user.fullName,
        role: data.user.role,
        identifier: data.user.identifier,
        district: data.user.district,
      });
    } catch {
      setErrorMessage('Registration failed. Check your connection and try again.');
    }
  };

  return (
    <>
      <main className="min-h-[calc(100dvh-132px)] w-full bg-[#F7F9FC] px-3 py-6 text-[#0B0E14] sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#D2DCEB] bg-white shadow-[0_18px_55px_rgba(11,14,20,0.10)]">
          <header className="space-y-2 bg-gradient-to-br from-[#0B0E14] via-[#102E6B] to-[#1453B8] px-5 py-6 text-center text-white sm:px-7">
            <AgroCareMark />
            <h1 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">
              UMUHINZI N&apos; UMWOROZI
            </h1>
            <p className="text-sm leading-relaxed text-white/90">
              {isSignUp
                ? 'Fungura konti yawe kugira ngo ukoreshe serivisi za AgroCare.'
                : 'Injira cyangwa wiyandikishe kugira ngo usuzume indwara z’ibihingwa n’amatungo.'}
            </p>
          </header>

          <div className="space-y-5 p-4 sm:p-6">
            <div role="tablist" aria-label="Account mode" className="grid grid-cols-2 gap-1.5 rounded-full border border-[#D2DCEB] bg-[#EEF3FA] p-1">
              <button type="button" role="tab" aria-selected={!isSignUp} onClick={() => switchMode('signin')}
                className={`min-h-11 rounded-full px-3 text-sm font-bold transition-colors ${!isSignUp ? 'bg-[#1453B8] text-white shadow-sm' : 'text-[#536174] hover:text-[#0B0E14]'}`}>
                {dict.login.signinTab || 'Injira'}
              </button>
              <button type="button" role="tab" aria-selected={isSignUp} onClick={() => switchMode('signup')}
                className={`min-h-11 rounded-full px-3 text-sm font-bold transition-colors ${isSignUp ? 'bg-[#1453B8] text-white shadow-sm' : 'text-[#536174] hover:text-[#0B0E14]'}`}>
                {dict.login.signupTab || 'Iyandikishe'}
              </button>
            </div>

            {!isSignUp ? (
              <form onSubmit={handleSignInSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-[#D2DCEB] bg-[#EEF3FA]/70 p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6EFFC] text-[#1453B8]"><SproutIcon /></span>
                    <span className="min-w-0"><span className="block truncate text-sm font-bold">{dict.roles.farmer}</span><span className="block truncate text-xs text-[#64748B]">Crop Check</span></span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-[#D2DCEB] bg-[#EEF3FA]/70 p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6EFFC] text-[#1453B8]"><AnimalIcon /></span>
                    <span className="min-w-0"><span className="block truncate text-sm font-bold">{dict.roles.umworozi}</span><span className="block truncate text-xs text-[#64748B]">Animal Check</span></span>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS} htmlFor="login-identifier">{dict.login.identifierLabel}</label>
                  <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                    <input id="login-identifier" type="text" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder={dict.login.identifierPlaceholder} className={INPUT_CLASS + ' pl-11'} />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS} htmlFor="login-password">{dict.login.passwordLabel}</label>
                  <div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                    <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={INPUT_CLASS + ' pl-11 pr-12'} />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword} className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#E6EFFC]">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setShowForgotHelp((value) => !value)} className="min-h-9 text-sm font-bold text-[#1453B8] hover:underline">{dict.login.forgotPassword}</button>
                </div>
                {showForgotHelp && <p className="rounded-xl bg-[#EEF3FA] px-3.5 py-3 text-sm text-[#536174]">{dict.login.forgotHelp}</p>}
                {noticeMessage && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">{noticeMessage}</p>}
                {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{errorMessage}</p>}
                <button type="submit" className={BUTTON_CLASS}><span>{dict.login.signInBtn}</span><ArrowRight className="h-5 w-5" /></button>
                <p className="text-center text-sm text-[#64748B]">{dict.login.noAccountPrompt} <button type="button" onClick={() => switchMode('signup')} className="font-bold text-[#1453B8] hover:underline">{dict.login.signupTab}</button></p>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} noValidate className="space-y-4">
                <div>
                  <span className={LABEL_CLASS}>{dict.login.rolePrompt}</span>
                  <div role="group" aria-label="User role" className="grid grid-cols-3 gap-2">
                    {roles.map((item) => (
                      <button key={item.id} type="button" aria-pressed={role === item.id} onClick={() => { onChangeRole(item.id); setErrorMessage(''); }}
                        className={`min-h-11 rounded-xl border px-2 py-2 text-xs font-bold transition-colors sm:text-sm ${role === item.id ? 'border-[#1453B8] bg-[#1453B8] text-white' : 'border-[#D2DCEB] bg-[#F7F9FC] text-[#536174] hover:border-[#1453B8]'}`}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS} htmlFor="signup-fullname">{dict.login.fullNameLabel}</label>
                  <div className="relative"><User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                    <input id="signup-fullname" type="text" autoComplete="name" required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={dict.login.fullNamePlaceholder} className={INPUT_CLASS + ' pl-11'} />
                  </div>
                </div>

                {role === 'agronome' && (
                  <section className="space-y-3 rounded-2xl border border-[#D2DCEB] bg-[#F7F9FC] p-3.5">
                    <div><h2 className="text-sm font-extrabold text-[#182235]">AgroVet · Umwirondoro w’umwuga</h2><p className="mt-1 text-xs leading-relaxed text-[#64748B]">Uzuza amakuru yose hano. Ubusabe bwawe buzabanza gusuzumwa na Admin.</p></div>
                    <div><label className={LABEL_CLASS} htmlFor="agrovet-type">Umwuga</label><select id="agrovet-type" value={professionalType} onChange={(e) => setProfessionalType(e.target.value as 'agronomist' | 'veterinarian')} className={INPUT_CLASS}><option value="agronomist">Agronomist</option><option value="veterinarian">Veterinarian</option></select></div>
                    <div><label className={LABEL_CLASS} htmlFor="agrovet-qualification">Impamyabumenyi / Qualification</label><input id="agrovet-qualification" required value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="Urugero: Diploma in Agriculture" className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS} htmlFor="agrovet-institution">Ishuri / Institution</label><input id="agrovet-institution" required value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="Izina ry’ishuri wizeho" className={INPUT_CLASS} /></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className={LABEL_CLASS} htmlFor="agrovet-registration">License / Reg. No.</label><input id="agrovet-registration" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} className={INPUT_CLASS} /></div>
                      <div><label className={LABEL_CLASS} htmlFor="agrovet-experience">Experience (years)</label><input id="agrovet-experience" type="number" min="0" max="60" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className={INPUT_CLASS} /></div>
                    </div>
                    <div><label className={LABEL_CLASS} htmlFor="agrovet-proof">Icyemezo cy’umwuga (PDF, JPG, PNG · max 4 MB)</label><input id="agrovet-proof" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required onChange={(e) => setProofFile(e.target.files?.[0] || null)} className="block w-full text-sm text-[#536174] file:mr-2 file:rounded-lg file:border-0 file:bg-[#E6EFFC] file:px-3 file:py-2 file:font-bold file:text-[#1453B8]" />{proofFile && <p className="text-xs text-green-700">{proofFile.name}</p>}</div>
                  </section>
                )}

                <div><label className={LABEL_CLASS} htmlFor="signup-identifier">{dict.login.identifierLabel}</label><div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" /><input id="signup-identifier" type="text" autoComplete="username" required value={signupIdentifier} onChange={(e) => setSignupIdentifier(e.target.value)} placeholder={dict.login.identifierPlaceholder} className={INPUT_CLASS + ' pl-11'} /></div></div>
                <div><label className={LABEL_CLASS} htmlFor="signup-password">{dict.login.passwordLabel}</label><div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" /><input id="signup-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} placeholder="••••••••" className={INPUT_CLASS + ' pl-11 pr-12'} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? dict.login.hidePassword : dict.login.showPassword} className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#E6EFFC]">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div><p className="mt-1 text-xs text-[#64748B]">Nibura inyuguti 8.</p></div>
                {noticeMessage && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">{noticeMessage}</p>}
                {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{errorMessage}</p>}
                <button type="submit" className={BUTTON_CLASS}><span>{role === 'agronome' ? 'Ohereza ubusabe bwa AgroVet' : dict.login.createAccountBtn}</span><ArrowRight className="h-5 w-5" /></button>
                <p className="text-center text-sm text-[#64748B]">{dict.login.noAccountPrompt} <button type="button" onClick={() => switchMode('signin')} className="font-bold text-[#1453B8] hover:underline">{dict.login.signinTab}</button></p>
              </form>
            )}
          </div>
        </div>
      </main>

      {onboarding && (
        <AgroCareOnboarding
          role={onboarding.role}
          initialDistrict={onboarding.district || ''}
          onComplete={() => {
            if (onboarding.district) onChangeDistrict(onboarding.district);
            onSignIn(onboarding.role, onboarding.identifier, onboarding.name);
            setOnboarding(null);
          }}
        />
      )}
    </>
  );
}

function SproutIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5"><path d="M12 20v-8m0 0C12 6 6 4 3 4c0 6 3 9 9 8Zm0 0c0-6 6-8 9-8 0 6-3 9-9 8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function AnimalIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5"><path d="M7 10 5 6 2.5 8l1 5M17 10l2-4 2.5 2-1 5M7 14c0-2 2-4 5-4s5 2 5 4v4H7v-4Zm2 1h.01M15 15h.01M10 18v2m4-2v2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
