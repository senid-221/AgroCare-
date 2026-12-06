'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
import type { AppSection, Language, UserRole } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TopHeaderProps {
  dict: Dictionary;
  role: UserRole;
  activeSection: AppSection;
  isAuthenticated: boolean;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onSelectSection: (section: AppSection) => void;
  onStartNewWizard: () => void;
  onOpenLogin: () => void;
  onSignOut: () => void;
}

export function TopHeader({
  dict,
  role,
  activeSection,
  isAuthenticated,
  language,
  onChangeLanguage,
  onSelectSection,
  onStartNewWizard,
  onOpenLogin,
  onSignOut,
}: TopHeaderProps) {
  const navItems: Array<{ id: AppSection; label: string }> = role === 'umworozi' || role === 'agronome'
    ? []
    : [
        { id: 'wizard', label: dict.nav.wizard },
        { id: 'cases', label: dict.nav.cases },
        { id: 'yield', label: dict.nav.yield },
        { id: 'guide', label: language === 'rw' ? 'Inama z’ubuhinzi' : language === 'fr' ? 'Guide pratique' : 'Field Guide' },
      ];

  return (
    <header className="sticky top-0 z-30 w-full max-w-full overflow-x-clip border-b border-[#D2DCEB] bg-white text-[#0B0E14] shadow-sm">
      <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-wrap items-center justify-between gap-2 px-3.5 py-2 sm:gap-6 sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={() => (isAuthenticated ? onSelectSection('wizard') : onOpenLogin())}
          className="inline-flex min-h-[44px] min-w-0 max-w-[calc(100%-150px)] shrink items-center gap-2 overflow-hidden text-left text-base font-bold tracking-tight text-[#0B0E14] sm:gap-2.5 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8]"
        >
          <img
            src="/pwa-192x192.png"
            alt="AgroCare logo"
            className="h-9 w-9 shrink-0 rounded-full object-contain bg-white p-0.5 shadow-2xs sm:h-10 sm:w-10"
          />
          <span className="truncate">{dict.brand}</span>
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = isAuthenticated && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`min-h-[44px] border-b-2 px-1.5 text-base font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] ${
                  isActive
                    ? 'border-[#1453B8] text-[#1453B8]'
                    : 'border-transparent text-[#3D4756] hover:text-[#1453B8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher
            language={language}
            onChangeLanguage={onChangeLanguage}
            variant="light"
            layoutId="header-trilingual-pill"
          />

          {isAuthenticated && (
            <button
              type="button"
              onClick={onStartNewWizard}
              className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl bg-[#1453B8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0E3E8C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] sm:px-5"
            >
              {dict.primaryCta}
            </button>
          )}

          {isAuthenticated && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label={dict.login.switchAccountBtn}
              title={dict.login.switchAccountBtn}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#D2DCEB] bg-[#F7F9FC] px-2.5 py-1.5 text-sm font-semibold text-[#3D4756] transition-colors hover:bg-[#EEF3FA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] sm:min-h-[40px] sm:px-3.5"
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span className="hidden sm:inline">{dict.login.switchAccountBtn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
