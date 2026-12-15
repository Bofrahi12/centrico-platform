// Server-side Smart Assistant mount (lane A perf, 2026-12-15).
// Renders ONLY the lightweight launcher: no DB queries in the root
// layout, no unit DTOs in the page payload, no dialog bundle in
// First Load JS. Data + dialog load on first open via
// components/AssistantLauncher.tsx → GET /api/assistant
// (lib/assistant-units.ts builds the same sanitized DTOs as before).
// Rendered once from the root layout on public pages only (the
// middleware stamps x-centrico-path there; admin/API never get it).
// SMART_ASSISTANT=off = rollback (launcher and API both disappear).
import AssistantLauncher from './AssistantLauncher';
import { smartAssistantEnabled } from '@/lib/assistant';
import { A } from '@/lib/assistant-copy';
import type { Lang } from '@/lib/i18n';

export default function AssistantMount({ lang }: { lang: Lang }) {
  if (!smartAssistantEnabled()) return null;
  return <AssistantLauncher lang={lang} label={A.open[lang]} />;
}
