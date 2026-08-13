import { ArrowRight, Check, ClipboardCheck, Download, FileUp, PackageCheck, ShieldAlert, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useWorkbench } from '../WorkbenchContext';
import { updateSettings } from '../db';
import { downloadSample } from '../exports';
import { LoadingScreen, PageHeading, StatusPill } from '../components';

export function WorkspaceHome() {
  const { snapshot, loading, refresh } = useWorkbench();
  const navigate = useNavigate();
  if (loading || !snapshot) return <LoadingScreen />;
  const openBlocking = snapshot.issues.filter(issue => issue.resolution === 'open' && issue.severity === 'blocking').length;
  const published = snapshot.records.filter(record => record.state === 'published').length;
  const ready = snapshot.records.filter(record => record.state === 'ready').length;
  const metrics: { label: string; value: number; note: string; Icon: LucideIcon; kind: 'neutral' | 'success' | 'danger' | 'info' }[] = [
    { label: 'Import batches', value: snapshot.batches.length, note: 'Files saved locally', Icon: FileUp, kind: 'neutral' },
    { label: 'Ready to publish', value: ready, note: 'Records with no blockers', Icon: PackageCheck, kind: 'success' },
    { label: 'Blocking issues', value: openBlocking, note: 'Require a decision', Icon: ShieldAlert, kind: openBlocking ? 'danger' : 'success' },
    { label: 'Published records', value: published, note: 'Available for export', Icon: ClipboardCheck, kind: 'info' },
  ];
  const steps = [
    { title: 'Import a supplier file', complete: snapshot.batches.length > 0, description: 'Upload CSV or JSON and confirm its columns.', to: '/imports/new' },
    { title: 'Review detected issues', complete: snapshot.batches.length > 0 && openBlocking === 0, description: 'Correct only the records that need attention.', to: '/review' },
    { title: 'Publish and export', complete: published > 0, description: 'Create a clean, traceable canonical catalog.', to: '/catalog' },
  ];
  return <div className="workspace-home space-y-8">
    <div className="workspace-home-art" aria-hidden="true" />
    <PageHeading eyebrow="Supplier catalog quality workbench" title="Import supplier data. Fix exceptions. Export a trusted catalog." description="Turn inconsistent industrial-parts files into normalized, reviewable records without cloud setup or hidden AI decisions." actions={<><button className="btn-secondary" onClick={() => downloadSample('csv')}><Download className="h-4 w-4" />Download sample</button><Link className="btn-primary" to="/imports/new"><FileUp className="h-4 w-4" />Import catalog</Link></>} />
    {!snapshot.settings.checklistDismissed && <section className="panel p-5 sm:p-6" aria-labelledby="getting-started"><div className="flex items-start justify-between gap-4"><div><h2 id="getting-started" className="text-lg font-bold text-slate-950">Your three-step workflow</h2><p className="mt-1 text-sm text-slate-600">Complete this checklist once, or dismiss it and continue at your own pace.</p></div><button className="icon-btn" aria-label="Dismiss getting started checklist" onClick={async () => { await updateSettings({ checklistDismissed: true }); await refresh(); }}><X className="h-4 w-4" /></button></div><ol className="mt-5 grid gap-3 lg:grid-cols-3">{steps.map((step, index) => <li key={step.title}><Link to={step.to} className="group flex h-full gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-sky-300 hover:bg-sky-50"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${step.complete ? 'bg-green-100 text-green-800' : 'bg-white text-slate-700 ring-1 ring-slate-300'}`}>{step.complete ? <Check className="h-4 w-4" /> : index + 1}</span><span><strong className="block text-sm text-slate-950">{step.title}</strong><span className="mt-1 block text-xs leading-5 text-slate-600">{step.description}</span></span></Link></li>)}</ol></section>}
    <section aria-label="Workspace metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, note, Icon, kind }) => <article key={label} className="panel p-5"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-600">{label}</span><span className="rounded-lg bg-slate-100 p-2 text-slate-600"><Icon className="h-4 w-4" /></span></div><div className="mt-4 text-3xl font-bold text-slate-950">{value}</div><div className="mt-2"><StatusPill kind={kind}>{note}</StatusPill></div></article>)}</section>
    <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]"><div className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="font-bold text-slate-950">Recent imports</h2><Link className="text-link" to="/imports">View all <ArrowRight className="h-4 w-4" /></Link></div>{snapshot.batches.length ? <div className="divide-y divide-slate-200">{snapshot.batches.slice(0, 4).map(batch => <button key={batch.id} onClick={() => navigate(`/imports/${batch.id}`)} className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"><span><strong className="block text-sm text-slate-950">{batch.fileName}</strong><span className="mt-1 block text-xs text-slate-500">{batch.totalRows} records · {new Date(batch.createdAt).toLocaleString()}</span></span><StatusPill kind={batch.status === 'published' ? 'success' : batch.blockingCount ? 'danger' : 'info'}>{batch.status.replace('_', ' ')}</StatusPill></button>)}</div> : <div className="px-5 py-12 text-center text-sm text-slate-600">No supplier files imported yet.</div>}</div><aside className="rounded-2xl border border-sky-200 bg-sky-50 p-6"><h2 className="text-lg font-bold text-slate-950">What TraceForge checks</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">{['Required brand and part numbers','Industrial weight, length, temperature, and voltage units','Duplicates within a file and collisions with your catalog','A complete evidence trail for every correction'].map(item => <li key={item} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-green-700" />{item}</li>)}</ul></aside></section>
  </div>;
}
