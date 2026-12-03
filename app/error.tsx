'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('AgroCare application error:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8FC] px-4 py-10">
      <section className="w-full max-w-lg space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-[#0F172A]">Habaye ikibazo muri AgroCare</h1>
        <p className="text-sm leading-relaxed text-[#475569]">
          Igice cya porogaramu cyahuye n’ikosa. Ongera ugerageze. Niba bikomeje, ohereza ubu butumwa ku itsinda rya tekiniki.
        </p>
        <div className="rounded-xl bg-[#F8FAFC] p-3">
          <p className="text-xs font-semibold text-[#64748B]">ERROR MESSAGE</p>
          <p className="mt-1 break-words font-mono text-sm text-[#B91C1C]">
            {error.message || 'Unknown client-side error'}
          </p>
          {error.digest ? (
            <p className="mt-2 break-all text-xs text-[#64748B]">Reference: {error.digest}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-11 w-full rounded-xl bg-[#00549E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00427D]"
        >
          Ongera ugerageze
        </button>
      </section>
    </main>
  );
}
