'use client';

import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const clearLegacyCaches = async () => {
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(
          keys
            .filter((key) => key === 'umusaruro-ai-v1' || key === 'umusaruro-ai-v2')
            .map((key) => window.caches.delete(key))
        );
      }
    };

    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      const hadController = Boolean(navigator.serviceWorker.controller);
      Promise.all([
        clearLegacyCaches(),
        navigator.serviceWorker.getRegistrations().then((regs) =>
          Promise.all(regs.map((reg) => reg.unregister()))
        ),
      ])
        .then(([, results]) => {
          const unregisteredAny = Array.isArray(results) && results.some(Boolean);
          if (hadController && unregisteredAny && !sessionStorage.getItem('umusaruro_sw_cleaned_v3')) {
            sessionStorage.setItem('umusaruro_sw_cleaned_v3', '1');
            window.location.reload();
          }
        })
        .catch(() => undefined);
      return;
    }

    clearLegacyCaches()
      .then(() =>
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      )
      .then((reg) => reg.update().catch(() => undefined))
      .catch(() => undefined);
  }, []);

  return null;
}

export function PWAInstallButton({ label }: { label: string }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#00549E]/30 bg-white px-2.5 py-1.5 text-xs font-medium text-[#00549E] transition-colors hover:bg-[#EEF4FB] whitespace-nowrap shrink-0 sm:min-h-[42px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00549E]"
      >
        <Download className="h-4 w-4 text-[#00549E]" strokeWidth={1.85} />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 sm:min-h-[42px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
        >
          <Download className="h-4 w-4 text-[#00549E]" strokeWidth={1.85} />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#0F172A]">Install Umusaruro AI</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4C5A67] hover:bg-[#F1F5F9]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4C5A67]">
                1. Tap the <strong>Share</strong> icon in Safari.<br />
                2. Select <strong>Add to Home Screen</strong> to use Umusaruro AI offline in the field.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#00549E] py-2.5 text-sm font-semibold text-white hover:bg-[#00427D]"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
