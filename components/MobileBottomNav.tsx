'use client';

import React from 'react';
import { Stethoscope, ClipboardList, TrendingUp, BookOpen } from 'lucide-react';
import type { AppSection, Language, UserRole } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n';

interface MobileBottomNavProps {
  dict: Dictionary;
  role: UserRole;
  language: Language;
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  pendingSyncCount: number;
}

export function MobileBottomNav({
  dict,
  role,
  language,
  activeSection,
  onSelectSection,
  pendingSyncCount,
}: MobileBottomNavProps) {
  if (role === 'umworozi' || role === 'agronome') return null;

  const items: Array<{
    id: AppSection;
    label: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
        { id: 'wizard', label: dict.nav.wizard, Icon: Stethoscope },
        { id: 'cases', label: dict.nav.cases, Icon: ClipboardList },
        { id: 'yield', label: dict.nav.yield, Icon: TrendingUp },
        { id: 'guide', label: language === 'rw' ? 'Inama' : language === 'fr' ? 'Guide' : 'Guide', Icon: BookOpen },
      ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 grid h-[60px] grid-cols-4 border-t border-[#D2DCEB] bg-white/95 backdrop-blur-md md:hidden`}
    >
      {items.map(({ id, label, Icon }) => {
        const isActive = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectSection(id)}
            className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 px-0.5 text-[11px] font-semibold leading-tight transition-colors ${
              isActive ? 'text-[#1453B8]' : 'text-[#3D4756]'
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={isActive ? 2.15 : 1.85} />
            <span className="max-w-full truncate">{label}</span>
            {id === 'cases' && pendingSyncCount > 0 && (
              <span className="absolute top-1.5 right-4 rounded-sm bg-[#B45309] px-1.5 text-[10px] font-bold text-white tabular-nums">
                {pendingSyncCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
