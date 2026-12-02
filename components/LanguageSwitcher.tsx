'use client';

import React from 'react';
import { motion } from 'motion/react';
import type { Language } from '@/lib/types';

interface LanguageSwitcherProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  variant?: 'header' | 'light';
  layoutId?: string;
}

const LANGUAGES: Array<{ id: Language; label: string; name: string }> = [
  { id: 'rw', label: 'RW', name: 'Kinyarwanda' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'fr', label: 'FR', name: 'Français' },
];

export function LanguageSwitcher({
  language,
  onChangeLanguage,
  variant = 'header',
  layoutId = 'trilingual-fluid-pill',
}: LanguageSwitcherProps) {
  const isHeader = variant === 'header';

  return (
    <div
      role="group"
      aria-label="Language"
      className={`relative inline-flex items-center rounded-full p-1 ${
        isHeader
          ? 'border border-white/20 bg-[#003D73]'
          : 'border border-[#CBD5E1] bg-[#E2E8F0]/80'
      }`}
    >
      {LANGUAGES.map((item) => {
        const isActive = language === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeLanguage(item.id)}
            aria-label={item.name}
            aria-pressed={isActive}
            className={`relative z-10 flex min-h-[34px] min-w-[38px] items-center justify-center rounded-full px-2.5 text-xs font-bold tracking-wide transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[36px] sm:min-w-[44px] sm:px-3 sm:text-sm ${
              isHeader
                ? isActive
                  ? 'text-[#00549E] focus-visible:outline-white'
                  : 'text-white/85 hover:text-white focus-visible:outline-white'
                : isActive
                  ? 'text-[#0F172A] focus-visible:outline-[#00549E]'
                  : 'text-[#4C5A67] hover:text-[#0F172A] focus-visible:outline-[#00549E]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: 'spring',
                  stiffness: 440,
                  damping: 32,
                  mass: 0.75,
                }}
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.16)]"
              />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
