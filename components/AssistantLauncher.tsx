'use client';

// Smart Assistant launcher (lane A perf, 2026-12-15).
// Only this button ships in First Load JS. The dialog chunk
// (SmartAssistant + assistant rule engine + 4-language copy + dialog
// CSS) and the 17-unit DTOs (GET /api/assistant) load on first
// interaction intent (hover/focus/touch) or click — most visitors
// never open the assistant, so neither cost is on the critical path
// any more. Behaviour once open is unchanged: availability only from
// POST /api/availability, booking = request + manual confirmation.
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { trackFirstPartyEvent } from './format';
import type { AssistantUnit } from '@/lib/assistant';
import type { Lang } from '@/lib/i18n/client';
import './assistant-launcher.css';

const SmartAssistant = dynamic(() => import('./SmartAssistant'), { ssr: false });

interface AssistantData { units: AssistantUnit[]; whatsappNumber: string; cancellationText?: string }

export default function AssistantLauncher({
  lang, label,
}: {
  lang: Lang;
  label: string;
}) {
  const [data, setData] = useState<AssistantData | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const pending = useRef<Promise<AssistantData> | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const preload = useCallback((): Promise<AssistantData> => {
    if (data) return Promise.resolve(data);
    if (!pending.current) {
      // Chunk + data in parallel; either failing resets so a later
      // click retries instead of leaving a dead button.
      pending.current = Promise.all([
        import('./SmartAssistant'),
        fetch(`/api/assistant?lang=${lang}`).then(async (res) => {
          if (!res.ok) throw new Error(`assistant ${res.status}`);
          return (await res.json()) as AssistantData;
        }),
      ]).then(([, d]) => {
        if (!d.units?.length) throw new Error('assistant empty');
        setData(d);
        return d;
      }).catch((e) => {
        pending.current = null;
        throw e;
      });
    }
    return pending.current;
  }, [data, lang]);

  const onIntent = useCallback(() => {
    // Intent preload is best-effort: swallow errors, click retries.
    void preload().catch(() => {});
  }, [preload]);

  const onClick = useCallback(async () => {
    trackFirstPartyEvent('assistant_open', { lang });
    if (data) { setOpen(true); return; }
    setLoading(true);
    try {
      await preload();
      setOpen(true);
    } catch {
      // Leave the launcher in place; next click retries the fetch.
    } finally {
      setLoading(false);
    }
  }, [data, lang, preload]);

  // Focus return: when the dialog closes, focus goes back to the
  // launcher (the dialog unmounts, so its own focus return cannot).
  useEffect(() => {
    if (open) { wasOpen.current = true; return; }
    if (wasOpen.current) {
      wasOpen.current = false;
      btnRef.current?.focus();
    }
  }, [open ]);

  if (open && data) {
    return (
      <SmartAssistant
        lang={lang}
        units={data.units}
        whatsappNumber={data.whatsappNumber}
        cancellationText={data.cancellationText}
        initialOpen
        onClose={() => setOpen(false)}
      />
    );
  }
  return (
    <button
      type="button"
      ref={btnRef}
      className="sa-open"
      aria-haspopup="dialog"
      aria-expanded={false}
      aria-busy={loading || undefined}
      onClick={onClick}
      onMouseEnter={onIntent}
      onFocus={onIntent}
      onTouchStart={onIntent}
    >
      <span className="sa-open-dot" aria-hidden="true" />
      {label}
    </button>
  );
}
