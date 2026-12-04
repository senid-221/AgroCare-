'use client';

import React, { useRef, useState } from 'react';
import { ArrowUp, Loader2, MessageCircleQuestion } from 'lucide-react';
import type { Language } from '@/lib/types';

type Turn = { role: 'user' | 'assistant'; content: string };

interface AiFollowUpChatProps {
  language: Language;
  contextType: 'crop' | 'animal';
  caseSummary: Record<string, unknown>;
  offline: boolean;
}

const COPY = {
  rw: {
    title: 'Baraza kuri iki gisubizo',
    hint: 'Shyira mu gaciro igisubizo: ibyo wakora, ibyo kwirinda, n\'ibyo witegereza.',
    placeholder: 'Andik ikibazo...',
    send: 'Ohereza',
    thinking: 'Tekereza...',
    failed: 'Igisubizo nticyabonetse. Ongera ugerageze.',
    offline: 'Iki gikorwa gisaba internet.',
    starts: ['Ndeba iki mu murima?', 'Ibi ni byo ndwaye?', 'Nkorhe iki mbere y\'imvura?'],
  },
  en: {
    title: 'Ask about this result',
    hint: 'Turn the assessment into action: what to do, what to avoid, what to watch.',
    placeholder: 'Ask a question...',
    send: 'Send',
    thinking: 'Thinking...',
    failed: 'No answer came back. Please try again.',
    offline: 'This needs an internet connection.',
    starts: ['What should I watch for?', 'Is this spread to neighbours?', 'What to do before the rain?'],
  },
  fr: {
    title: 'Poser une question sur ce résultat',
    hint: 'Transformez l\'évaluation en action : quoi faire, quoi éviter, quoi surveiller.',
    placeholder: 'Posez une question...',
    send: 'Envoyer',
    thinking: 'Réflexion...',
    failed: 'Aucune réponse. Réessayez.',
    offline: 'Une connexion Internet est nécessaire.',
    starts: ['Que dois-je surveiller ?', 'Est-ce contagieux pour les voisins ?', 'Que faire avant la pluie ?'],
  },
} as const;

export function AiFollowUpChat({ language, contextType, caseSummary, offline }: AiFollowUpChatProps) {
  const t = COPY[language];
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    if (offline) {
      setError(t.offline);
      return;
    }
    setError('');
    setBusy(true);
    setDraft('');
    const nextTurns: Turn[] = [...turns, { role: 'user', content: text }];
    setTurns(nextTurns);
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          contextType,
          language,
          question: text,
          history: nextTurns.slice(0, -1),
          caseSummary,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || typeof payload.answer !== 'string') {
        throw new Error(payload?.error || t.failed);
      }
      setTurns((current) => [...current, { role: 'assistant', content: payload.answer }]);
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      });
    } catch {
      setError(t.failed);
      setTurns((current) => current.slice(0, -1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label={t.title} className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
      <div className="flex items-center gap-2">
        <MessageCircleQuestion className="h-4 w-4 shrink-0 text-[#00549E]" />
        <h3 className="text-sm font-semibold text-[#0F172A]">{t.title}</h3>
      </div>
      <p className="text-xs leading-relaxed text-[#64748B]">{t.hint}</p>

      {turns.length > 0 && (
        <div ref={scrollRef} className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {turns.map((turn, index) => (
            <div key={index} className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-sm leading-relaxed min-w-0 ${
                  turn.role === 'user' ? 'bg-[#00549E] text-white' : 'bg-[#F1F5F9] text-[#0F172A]'
                }`}
              >
                {turn.content}
              </p>
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{t.thinking}</span>
            </div>
          )}
        </div>
      )}

      {turns.length === 0 && (
        <div className="flex flex-wrap gap-1.5">
          {t.starts.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void ask(suggestion)}
              disabled={busy}
              className="rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#EEF4FB] disabled:opacity-60"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">{error}</p>}

      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t.placeholder}
          maxLength={600}
          aria-label={t.placeholder}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3 text-base"
        />
        <button
          type="submit"
          disabled={busy || draft.trim().length < 2}
          aria-label={t.send}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00549E] text-white transition-colors hover:bg-[#00427D] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowUp className="h-5 w-5" />}
        </button>
      </form>
    </section>
  );
}
