import React from 'react';
import { AlertTriangle, CheckCircle2, CircleAlert, CircleDot, FileCheck2 } from 'lucide-react';

export function StatusPill({ kind, children }: { kind: 'success' | 'warning' | 'danger' | 'neutral' | 'info'; children: React.ReactNode }) {
  const styles = {
    success: 'bg-green-50 text-green-800 border-green-200', warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-800 border-red-200', neutral: 'bg-slate-100 text-slate-700 border-slate-200', info: 'bg-sky-50 text-sky-800 border-sky-200',
  };
  const Icon = kind === 'success' ? CheckCircle2 : kind === 'warning' ? AlertTriangle : kind === 'danger' ? CircleAlert : CircleDot;
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[kind]}`}><Icon aria-hidden="true" className="h-3.5 w-3.5" />{children}</span>;
}

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: React.ReactNode }) {
  return <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-3xl">{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">{eyebrow}</p>}<h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">{description}</p></div>
    {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
  </div>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="panel flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center"><div className="mb-4 rounded-xl bg-sky-50 p-3 text-sky-700"><FileCheck2 className="h-6 w-6" aria-hidden="true" /></div><h2 className="text-lg font-bold text-slate-900">{title}</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function EvidenceTrail({ raw, normalized, result, decision }: { raw: string; normalized: string; result: string; decision: string }) {
  const items = [['Supplier value', raw || 'Empty'], ['Normalized value', normalized || 'Not available'], ['Validation result', result], ['Reviewer decision', decision]];
  return <section aria-label="Evidence trail" className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900"><FileCheck2 className="h-4 w-4 text-sky-700" aria-hidden="true" />Evidence trail</div><ol className="grid gap-3 lg:grid-cols-4">{items.map(([label, value], index) => <li key={label} className="relative rounded-lg border border-slate-200 bg-white p-3"><span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">{index + 1}. {label}</span><span className="mt-1 block break-words font-mono text-xs font-semibold text-slate-900">{value}</span></li>)}</ol></section>;
}

export function LoadingScreen() { return <div className="grid min-h-[50vh] place-items-center"><div role="status" className="flex items-center gap-3 text-sm font-semibold text-slate-600"><span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sky-700" />Opening local workspace…</div></div>; }
