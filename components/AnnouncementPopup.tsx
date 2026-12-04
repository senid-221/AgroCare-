'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Megaphone, Sprout, X } from 'lucide-react';
import type { Language } from '@/lib/types';
import type { Announcement } from '@/lib/announcements';

interface AnnouncementPopupProps {
  announcement: Announcement | null;
  language: Language;
  onDismiss: (id: string) => void;
}

const LABELS = {
  rw: { close: 'Funga', dismiss: 'Sinzongera kubibona', tag: { 'input-support': 'Ifumbire n’imbuto', product: 'Ibicuruzwa', notice: 'Itangazo' } },
  en: { close: 'Close', dismiss: 'Do not show again', tag: { 'input-support': 'Fertilizer & seed', product: 'Products', notice: 'Announcement' } },
  fr: { close: 'Fermer', dismiss: 'Ne plus afficher', tag: { 'input-support': 'Engrais & semences', product: 'Produits', notice: 'Annonce' } },
} as const;

export function AnnouncementPopup({ announcement, language, onDismiss }: AnnouncementPopupProps) {
  const t = LABELS[language];
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!announcement) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss(announcement.id);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      restoreRef.current?.focus?.();
    };
  }, [announcement, onDismiss]);

  const Icon = announcement?.kind === 'input-support' ? Sprout : Megaphone;
  const accent = announcement?.kind === 'input-support' ? '#15803D' : '#00549E';

  return (
    <AnimatePresence>
      {announcement && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="announcement-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => onDismiss(announcement.id)}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0F172A]/55 p-3 backdrop-blur-xs sm:items-center sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.28)]"
          >
            <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
                  style={{ backgroundColor: `${accent}14`, color: accent }}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                  {t.tag[announcement.kind]}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => onDismiss(announcement.id)}
                  aria-label={t.close}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  <X className="h-4.5 w-4.5" strokeWidth={2} />
                </button>
              </div>

              <h2 id="announcement-title" className="mt-3 text-lg font-bold leading-snug text-[#0F172A] sm:text-xl">
                {announcement.title[language]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">{announcement.body[language]}</p>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onDismiss(announcement.id)}
                  className="min-h-10 rounded-lg px-3 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  {t.dismiss}
                </button>
                {announcement.href && announcement.actionLabel ? (
                  <a
                    href={announcement.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onDismiss(announcement.id)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: accent }}
                  >
                    {announcement.actionLabel[language]}
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onDismiss(announcement.id)}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: accent }}
                  >
                    {t.close}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
