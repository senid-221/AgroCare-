'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="rw">
      <body style={{ margin: 0, minHeight: '100vh', background: '#F6F8FC', color: '#0F172A', fontFamily: 'system-ui, sans-serif' }}>
        <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <section style={{ width: '100%', maxWidth: 520, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 18, padding: 24, boxSizing: 'border-box' }}>
            <h1 style={{ fontSize: 22, margin: '0 0 12px' }}>Habaye ikibazo muri AgroCare</h1>
            <p style={{ color: '#475569', lineHeight: 1.6 }}>Porogaramu yahuye n’ikosa rikomeye. Ubutumwa bukurikira bufasha itsinda rya tekiniki kumenya icyateye ikibazo.</p>
            <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, overflowWrap: 'anywhere' }}>
              <strong style={{ fontSize: 12, color: '#64748B' }}>ERROR MESSAGE</strong>
              <p style={{ color: '#B91C1C', fontFamily: 'monospace', fontSize: 14 }}>{error?.message || 'Unknown application error'}</p>
              {error?.digest ? <small style={{ color: '#64748B' }}>Reference: {error.digest}</small> : null}
            </div>
            <button onClick={() => reset()} style={{ marginTop: 18, width: '100%', minHeight: 46, border: 0, borderRadius: 12, background: '#00549E', color: '#fff', fontWeight: 700, fontSize: 15 }}>Ongera ugerageze</button>
          </section>
        </main>
      </body>
    </html>
  );
}
