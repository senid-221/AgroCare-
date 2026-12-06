'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  updateCaseAgronomeReview,
} from '@/lib/agronomy-engine';
import { DICTIONARIES } from '@/lib/i18n';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import type {
  AppSection,
  CaseStatus,
  CropId,
  FieldCase,
  Language,
  UserRole,
} from '@/lib/types';
import { TopHeader } from './TopHeader';
import { DiagnosisChoice } from './DiagnosisChoice';
import { MobileBottomNav } from './MobileBottomNav';
import { LoginPortalView } from './LoginPortalView';
import { NextNextWizard } from './NextNextWizard';
import { CasesCollaborationView } from './CasesCollaborationView';
import { YieldOptimizerView } from './YieldOptimizerView';
import { AnimalHealthView } from './AnimalHealthView';
import { AgroCareOnboarding } from './AgroCareOnboarding';
import { AgroVetWorkspace } from './AgroVetWorkspace';
import { AnnouncementPopup } from './AnnouncementPopup';
import { pickAnnouncement } from '@/lib/announcements';

const STORAGE_CASES_KEY = 'umusaruro_ai_cases_v2';
const STORAGE_PREFS_KEY = 'umusaruro_ai_prefs_v2';
const STORAGE_ANNOUNCEMENTS_KEY = 'umusaruro_ai_announcements_v1';

export function AgriAppShell() {
  const browserOnline = useOnlineStatus();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeUserName, setActiveUserName] = useState('');
  const [role, setRole] = useState<UserRole>('farmer');
  const [language, setLanguage] = useState<Language>('rw');
  const [activeSection, setActiveSection] = useState<AppSection>('wizard');
  const [diagnosisDomain, setDiagnosisDomain] = useState<'crop' | 'animal' | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [lowDataMode, setLowDataMode] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<CropId>('potatoes');
  const [selectedDistrict, setSelectedDistrict] = useState('Musanze');
  const [areaAres, setAreaAres] = useState(30);
  const [cases, setCases] = useState<FieldCase[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [pendingOnboarding, setPendingOnboarding] = useState<{ role: UserRole; district: string } | null>(null);
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState<string[]>([]);
  const [agroVetApprovalPending, setAgroVetApprovalPending] = useState(false);

  // Hydrate persisted offline queue & preferences on mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedCases = localStorage.getItem(STORAGE_CASES_KEY);
        if (savedCases) {
          const parsed = JSON.parse(savedCases) as FieldCase[];
          if (Array.isArray(parsed)) {
            setCases(parsed);
          }
        }
        const savedPrefs = localStorage.getItem(STORAGE_PREFS_KEY);
        if (savedPrefs) {
          const prefs = JSON.parse(savedPrefs);
          if (prefs.language === 'rw' || prefs.language === 'en' || prefs.language === 'fr') {
            setLanguage(prefs.language);
          }
          if (prefs.role === 'farmer' || prefs.role === 'agronome' || prefs.role === 'umworozi' || prefs.role === 'rab') {
            setRole(prefs.role === 'rab' ? 'umworozi' : prefs.role);
          }
          if (typeof prefs.lowDataMode === 'boolean') setLowDataMode(prefs.lowDataMode);
          if (typeof prefs.activeUserName === 'string') setActiveUserName(prefs.activeUserName);
        }
        const savedAnnouncements = localStorage.getItem(STORAGE_ANNOUNCEMENTS_KEY);
        if (savedAnnouncements) {
          const parsed = JSON.parse(savedAnnouncements);
          if (Array.isArray(parsed)) {
            setDismissedAnnouncements(parsed.filter((item): item is string => typeof item === 'string'));
          }
        }
      } catch {
        // Ignore malformed local storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Restore a verified server session; localStorage is never trusted for authentication.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (cancelled || !data.user) return;
        if (data.approvalPending) {
          setAgroVetApprovalPending(true);
          setPendingOnboarding(null);
          setRole('agronome');
          setActiveUserName(data.user.fullName);
          setIsAuthenticated(false);
          return;
        }
        if (data.onboardingRequired) {
          setPendingOnboarding({ role: data.user.role, district: data.user.district });
          setIsAuthenticated(false);
          return;
        }
        setPendingOnboarding(null);
        setAgroVetApprovalPending(false);
        setRole(data.user.role);
        setActiveUserName(data.user.fullName);
        setSelectedDistrict(data.user.district || 'Musanze');
        setIsAuthenticated(true);
        setActiveSection(data.user.role === 'agronome' ? 'cases' : 'wizard');
        fetch('/api/cases', { credentials: 'same-origin', cache: 'no-store' })
          .then((response) => response.ok ? response.json() : null)
          .then((payload) => {
            if (cancelled || !Array.isArray(payload?.cases)) return;
            const restored = payload.cases.map((item: Partial<FieldCase>) => ({
              ...item,
              id: String(item.id || ''),
              createdAt: String(item.createdAt || new Date().toISOString()),
              cropId: item.cropId || 'beans',
              sector: item.sector || '',
              farmerName: item.farmerName || data.user.fullName,
              areaAres: Number(item.areaAres || 1),
              symptomIds: Array.isArray(item.symptomIds) ? item.symptomIds : [],
              diagnosis: (item.diagnosis || {}) as FieldCase['diagnosis'],
              syncStatus: 'synced',
              caseStatus: item.caseStatus || 'pending_agronome',
              ussdPayload: item.ussdPayload || '',
            })) as FieldCase[];
            setCases((previous) => [...previous.filter((item) => item.syncStatus === 'pending_sync'), ...restored]);
          })
          .catch(() => undefined);
      })
      .catch(() => {
        if (!cancelled) setIsAuthenticated(false);
      });
    return () => { cancelled = true; };
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(cases));
    } catch {
      // Storage quota safeguard
    }
  }, [cases, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({
          language,
          role,
          lowDataMode,
          isAuthenticated,
          activeUserName,
        })
      );
    } catch {
      // Ignore storage error
    }
  }, [language, role, lowDataMode, isAuthenticated, activeUserName, hydrated]);

  const effectiveOffline = !browserOnline;
  const dict = DICTIONARIES[language];
  const activeAnnouncement = hydrated && isAuthenticated && !pendingOnboarding && !agroVetApprovalPending
    ? pickAnnouncement(dismissedAnnouncements)
    : null;

  const handleDismissAnnouncement = (id: string) => {
    setDismissedAnnouncements((previous) => {
      if (previous.includes(id)) return previous;
      const next = [...previous, id];
      try {
        localStorage.setItem(STORAGE_ANNOUNCEMENTS_KEY, JSON.stringify(next));
      } catch {
        // Storage quota safeguard
      }
      return next;
    });
  };

  const pendingSyncCount = useMemo(
    () => cases.filter((c) => c.syncStatus === 'pending_sync').length,
    [cases]
  );

  const handleSaveCase = async (newCase: FieldCase): Promise<void> => {
    if (effectiveOffline) {
      setCases((prev) => [newCase, ...prev]);
      return;
    }
    try {
      const response = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(newCase),
      });
      const payload = await response.json();
      if (!response.ok || !payload.case) throw new Error(payload.error || 'Case save failed');
      setCases((prev) => [{ ...newCase, id: payload.case.id, createdAt: payload.case.createdAt, syncStatus: 'synced' }, ...prev]);
    } catch {
      // Preserve the real report for retry; never label it as synced until Neon confirms save.
      setCases((prev) => [{ ...newCase, syncStatus: 'pending_sync' }, ...prev]);
    }
  };

  const handleSyncAll = () => {
    if (effectiveOffline) return;
    const queued = cases.filter((item) => item.syncStatus === 'pending_sync');
    void Promise.all(queued.map(async (item) => {
      try {
        const response = await fetch('/api/cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(item),
        });
        const payload = await response.json();
        if (!response.ok || !payload.case) return null;
        return { oldId: item.id, id: payload.case.id, createdAt: payload.case.createdAt };
      } catch {
        return null;
      }
    })).then((synced) => {
      const successful = synced.filter((item): item is NonNullable<typeof item> => item !== null);
      if (!successful.length) return;
      setCases((previous) => {
        const replacements = new Map(successful.map((item) => [item.oldId, item]));
        return previous.map((item) => {
          const saved = replacements.get(item.id);
          return saved ? { ...item, id: saved.id, createdAt: saved.createdAt, syncStatus: 'synced' } : item;
        });
      });
    });
  };

  const handleUpdateReview = (
    caseId: string,
    caseStatus: CaseStatus,
    agronomeNotes: string,
    agronomeName: string
  ) => {
    const updateLocal = () => setCases((prev) =>
      updateCaseAgronomeReview(prev, caseId, { caseStatus, agronomeNotes, agronomeName })
    );
    if (effectiveOffline) {
      updateLocal();
      return;
    }
    void fetch('/api/cases', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ caseId, caseStatus, agronomeNotes }),
    }).then((response) => {
      if (response.ok) updateLocal();
    }).catch(() => undefined);
  };

  const handleSelectSection = (section: AppSection) => {
    setIsAuthenticated(true);
    setActiveSection(section);
    if (section === 'wizard') setDiagnosisDomain(null);
  };

  const handleStartNewWizard = () => {
    setIsAuthenticated(true);
    setActiveSection('wizard');
    setDiagnosisDomain(null);
    setWizardStep(1);
  };

  const handleSignIn = (selectedRole: UserRole, _identifier: string, fullName: string) => {
    setRole(selectedRole);
    setActiveUserName(fullName);
    setIsAuthenticated(true);
    setDiagnosisDomain(null);
    setActiveSection(selectedRole === 'agronome' ? 'cases' : 'wizard');
    if (selectedRole === 'farmer' || selectedRole === 'umworozi') setWizardStep(1);
  };

  const handleOpenLogin = () => {
    setIsAuthenticated(false);
    const input = document.getElementById('login-identifier');
    if (input) input.focus();
  };

  const handleSignOut = () => {
    void fetch('/api/auth/session', { method: 'DELETE', credentials: 'same-origin' }).catch(() => undefined);
    setIsAuthenticated(false);
    setAgroVetApprovalPending(false);
    setActiveUserName('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FC] text-[#0F172A]">
      <TopHeader
        dict={dict}
        role={role}
        activeSection={activeSection}
        isAuthenticated={isAuthenticated}
        language={language}
        onChangeLanguage={setLanguage}
        onSelectSection={handleSelectSection}
        onStartNewWizard={handleStartNewWizard}
        onOpenLogin={handleOpenLogin}
        onSignOut={handleSignOut}
      />

      {!isAuthenticated && !agroVetApprovalPending ? (
        <main className="flex-1">
          <LoginPortalView
            dict={dict}
            role={role}
            onChangeRole={setRole}
            onChangeDistrict={setSelectedDistrict}
            onSignIn={handleSignIn}
          />
        </main>
      ) : (
        <>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-6 sm:px-6 sm:py-8 md:pb-12">
            {(role === 'agronome' || agroVetApprovalPending) && (
              <AgroVetWorkspace name={activeUserName} />
            )}

            {activeSection === 'wizard' && diagnosisDomain === null && role === 'farmer' && (
              <DiagnosisChoice language={language} onChoose={setDiagnosisDomain} />
            )}

            {activeSection === 'wizard' && (diagnosisDomain === 'animal' || role === 'umworozi') && role !== 'agronome' && (
              <AnimalHealthView
                language={language}
                district={selectedDistrict}
                currentUserName={activeUserName}
                effectiveOffline={effectiveOffline}
              />
            )}

            {activeSection === 'wizard' && diagnosisDomain === 'crop' && role !== 'agronome' && !agroVetApprovalPending && (
              <NextNextWizard
                dict={dict}
                language={language}
                role={role}
                currentUserName={activeUserName}
                effectiveOffline={effectiveOffline}
                lowDataMode={lowDataMode}
                wizardStep={wizardStep}
                onStepChange={setWizardStep}
                selectedCrop={selectedCrop}
                onChangeCrop={setSelectedCrop}
                selectedDistrict={selectedDistrict}
                onChangeDistrict={setSelectedDistrict}
                areaAres={areaAres}
                onChangeAreaAres={setAreaAres}
                onSaveCase={handleSaveCase}
                onGoToCases={() => setActiveSection('cases')}
              />
            )}

            {activeSection === 'cases' && role !== 'agronome' && (
              <CasesCollaborationView
                dict={dict}
                language={language}
                role={role}
                currentUserName={activeUserName}
                cases={cases}
                pendingSyncCount={pendingSyncCount}
                effectiveOffline={effectiveOffline}
                onSyncAll={handleSyncAll}
                onUpdateReview={handleUpdateReview}
              />
            )}

            {activeSection === 'yield' && role !== 'agronome' && (
              <YieldOptimizerView
                dict={dict}
                language={language}
                effectiveOffline={effectiveOffline}
                selectedCrop={selectedCrop}
                onChangeCrop={setSelectedCrop}
                selectedDistrict={selectedDistrict}
                onChangeDistrict={setSelectedDistrict}
                areaAres={areaAres}
                onChangeAreaAres={setAreaAres}
              />
            )}
          </main>

          <MobileBottomNav
            dict={dict}
            role={role}
            language={language}
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            pendingSyncCount={pendingSyncCount}
          />
        </>
      )}

      <AnnouncementPopup
        announcement={activeAnnouncement}
        language={language}
        onDismiss={handleDismissAnnouncement}
      />

      {pendingOnboarding && (
        <AgroCareOnboarding
          role={pendingOnboarding.role}
          initialDistrict={pendingOnboarding.district}
          onComplete={() => {
            void fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
              .then((response) => response.json())
              .then((data) => {
                if (!data.user || data.onboardingRequired) return;
                setPendingOnboarding(null);
                setRole(data.user.role);
                setActiveUserName(data.user.fullName);
                setSelectedDistrict(data.user.district || 'Musanze');
                setIsAuthenticated(true);
                setActiveSection(data.user.role === 'agronome' ? 'cases' : 'wizard');
              })
              .catch(() => undefined);
          }}
        />
      )}

      <footer
        className={`border-t border-[#E2E8F0] bg-white/80 px-4 py-3 text-center text-xs text-[#4C5A67] sm:px-6 ${
          isAuthenticated ? 'pb-[72px] md:pb-3' : 'agro-login-footer'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-center sm:justify-end">
          <span>{dict.footer.poweredBy}</span>
        </div>
      </footer>
    </div>
  );
}
