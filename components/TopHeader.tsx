'use client';

import React from 'react';
import { LogOut, Sprout } from 'lucide-react';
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
  const navItems: Array<{ id: AppSection; label: string }> = role === 'umworozi'
    ? [{ id: 'wizard', label: language === 'rw' ? 'Amatungo' : language === 'fr' ? 'Animaux' : 'Livestock' }]
    : [
        { id: 'wizard', label: dict.nav.wizard },
        { id: 'cases', label: dict.nav.cases },
        { id: 'yield', label: dict.nav.yield },
      ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#00427D] bg-[#00549E] text-white shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2 sm:gap-6 sm:px-6 sm:py-3">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => (isAuthenticated ? onSelectSection('wizard') : onOpenLogin())}
          className="inline-flex min-h-[44px] items-center gap-2 text-left text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 sm:gap-2.5 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#00549E] shadow-2xs sm:h-9 sm:w-9">
            <Sprout className="h-4.5 w-4.5 text-[#15803D] sm:h-5 sm:w-5" strokeWidth={2.1} />
          </span>
          <span>{dict.brand}</span>
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = isAuthenticated && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`min-h-[44px] border-b-2 px-1.5 text-base font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? 'border-white text-white'
                    : 'border-transparent text-white/80 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Fluid trilingual button + desktop primary CTA + logout when authenticated */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <LanguageSwitcher
            language={language}
            onChangeLanguage={onChangeLanguage}
            variant="header"
            layoutId="header-trilingual-pill"
          />

          <button
            type="button"
            onClick={isAuthenticated ? onStartNewWizard : onOpenLogin}
            className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#00549E] transition-colors hover:bg-[#EEF4FB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5"
          >
            {isAuthenticated ? dict.primaryCta : dict.login.signInBtn}
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label={dict.login.switchAccountBtn}
              title={dict.login.switchAccountBtn}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[40px] sm:px-3.5"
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
