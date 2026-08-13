import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCheck, CheckCircle2, Edit3, Filter, Search, SkipForward, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useWorkbench } from '../WorkbenchContext';
import { deleteRecoveryDraft, excludeRecord, getRawRow, getRecoveryDraft, resolveIssue, saveRecoveryDraft } from '../db';
import type { RawSupplierRow } from '../types';
import { EmptyState, EvidenceTrail, LoadingScreen, PageHeading, StatusPill } from '../components';

export function ReviewQueue() {
  const { snapshot, loading, refresh } = useWorkbench();
  const [params] = useSearchParams();
  const [severity, setSeverity] = useState('all');
  const [rule, setRule] = useState('all');
  const [brand, setBrand] = useState('all');
  const [batch, setBatch] = useState(params.get('batch') ?? 'all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editReadyIssue, setEditReadyIssue] = useState('');
  const [draftStatus, setDraftStatus] = useState('');
  const [rawRow, setRawRow] = useState<RawSupplierRow | undefined>();
  const [message, setMessage] = useState('');

  const openIssues = useMemo(() => snapshot?.issues.filter(issue => issue.resolution === 'open') ?? [], [snapshot]);
  const filtered = useMemo(() => openIssues.filter(issue => {
    const record = snapshot?.records.find(item => item.id === issue.recordId);
    return (severity === 'all' || issue.severity === severity) && (rule === 'all' || issue.ruleCode === rule) && (brand === 'all' || record?.brand === brand) && (batch === 'all' || issue.batchId === batch) && (!query || `${record?.brand} ${record?.partNumber} ${issue.message}`.toLowerCase().includes(query.toLowerCase()));
  }), [openIssues, snapshot, severity, rule, brand, batch, query]);
  const selected = filtered.find(issue => issue.id === selectedId) ?? filtered[0];
  const record = snapshot?.records.find(item => item.id === selected?.recordId);

  useEffect(() => {
    if (!selected) return;
    let active = true;
    setEditReadyIssue(''); setDraftStatus('');
    void getRecoveryDraft<string>(`review:${selected.id}`).then(draft => {
      if (!active) return;
      setEditValue(draft?.payload ?? selected.suggestion ?? selected.normalizedValue ?? selected.rawValue);
      setEditReadyIssue(selected.id);
      if (draft) setDraftStatus('Recovered unsaved manual value');
    });
    return () => { active = false; };
  }, [selected]);
  useEffect(() => {
    if (!selected || editReadyIssue !== selected.id) return;
    setDraftStatus('Saving draft…');
    const timer = window.setTimeout(() => { void saveRecoveryDraft(`review:${selected.id}`, 'review', editValue).then(() => setDraftStatus('Manual value autosaved locally')); }, 200);
    return () => window.clearTimeout(timer);
  }, [editReadyIssue, editValue, selected]);
  useEffect(() => { if (record) void getRawRow(record.rawRowId).then(setRawRow); }, [record]);
  if (loading || !snapshot) return <LoadingScreen />;

  async function act(action: 'accept' | 'edit' | 'ignore') {
    if (!selected) return;
    setMessage('');
    try { await resolveIssue(selected.id, action, editValue); await deleteRecoveryDraft(`review:${selected.id}`); await refresh(); setSelectedId(''); setMessage('Decision saved to the evidence trail.'); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'The decision could not be saved.'); }
  }
  async function acceptSafeNormalizations() {
    const safe = openIssues.filter(issue => issue.severity === 'warning' && issue.ruleCode === 'conflicting_value' && issue.suggestion);
    for (const issue of safe) await resolveIssue(issue.id, 'accept');
    await refresh(); setMessage(`${safe.length} safe normalization${safe.length === 1 ? '' : 's'} accepted.`);
  }
  async function excludeSelected() {
    if (!selected || !record) return;
    await excludeRecord(record.id); await deleteRecoveryDraft(`review:${selected.id}`); await refresh(); setSelectedId('');
  }
  const brands = [...new Set(snapshot.records.map(item => item.brand).filter(Boolean))].sort();
  const rules = [...new Set(openIssues.map(issue => issue.ruleCode))].sort();

  return <div className="space-y-6"><PageHeading eyebrow="Step 2 of 3" title="Review queue" description="Focus on exceptions. TraceForge shows the source value, deterministic normalization, validation rule, and your final decision." actions={openIssues.some(issue => issue.severity === 'warning' && issue.suggestion) ? <button className="btn-secondary" onClick={() => void acceptSafeNormalizations()}><CheckCheck className="h-4 w-4" />Accept safe normalizations</button> : undefined} />
    {message && <div role="status" className={message.includes('could not') || message.includes('must') ? 'alert-danger' : 'alert-success'}><CheckCircle2 className="h-5 w-5" />{message}</div>}
    {openIssues.length === 0 ? <EmptyState title="Review queue is clear" description="There are no unresolved issues. Ready records can now be published from their import batch." /> : <>
      <section className="panel p-4"><div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900"><Filter className="h-4 w-4" />Filter exceptions</div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><label><span className="field-label">Search</span><span className="relative block"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input className="pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Product or issue" /></span></label><label><span className="field-label">Severity</span><select value={severity} onChange={event => setSeverity(event.target.value)}><option value="all">All severities</option><option value="blocking">Blocking</option><option value="warning">Warning</option></select></label><label><span className="field-label">Issue type</span><select value={rule} onChange={event => setRule(event.target.value)}><option value="all">All issue types</option>{rules.map(item => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></label><label><span className="field-label">Supplier batch</span><select value={batch} onChange={event => setBatch(event.target.value)}><option value="all">All batches</option>{snapshot.batches.map(item => <option key={item.id} value={item.id}>{item.fileName}</option>)}</select></label><label><span className="field-label">Brand</span><select value={brand} onChange={event => setBrand(event.target.value)}><option value="all">All brands</option>{brands.map(item => <option key={item} value={item}>{item}</option>)}</select></label></div></section>
      <div className="grid min-h-[620px] gap-5 xl:grid-cols-[360px_1fr]"><aside className="panel overflow-hidden"><div className="border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-900">{filtered.length} matching issue{filtered.length === 1 ? '' : 's'}</div><div className="max-h-[680px] divide-y divide-slate-200 overflow-y-auto">{filtered.map(issue => { const item = snapshot.records.find(value => value.id === issue.recordId); return <button key={issue.id} onClick={() => setSelectedId(issue.id)} className={`w-full cursor-pointer p-4 text-left transition-colors ${selected?.id === issue.id ? 'bg-sky-50 shadow-[inset_3px_0_0_#0369a1]' : 'hover:bg-slate-50'}`}><div className="flex items-start justify-between gap-2"><strong className="text-sm text-slate-950">{item?.brand || 'Missing brand'} {item?.partNumber || 'Missing part'}</strong><StatusPill kind={issue.severity === 'blocking' ? 'danger' : 'warning'}>{issue.severity}</StatusPill></div><p className="mt-2 text-xs leading-5 text-slate-600">{issue.message}</p><span className="mt-2 block text-[11px] font-semibold text-slate-500">Row {item?.rowNumber} · {item?.sourceFile}</span></button>})}</div></aside>
        {selected && record ? <main className="space-y-5"><section className="panel p-5 sm:p-6"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><span className="text-xs font-bold uppercase tracking-wide text-slate-500">{record.sourceFile} · row {record.rowNumber}</span><h2 className="mt-2 text-xl font-bold text-slate-950">{record.brand || 'Missing brand'} {record.partNumber || 'Missing part number'}</h2><p className="mt-1 text-sm text-slate-600">{record.description || 'No supplier description'}</p></div><StatusPill kind={selected.severity === 'blocking' ? 'danger' : 'warning'}>{selected.severity}: {selected.ruleCode.replaceAll('_', ' ')}</StatusPill></div><div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex gap-3"><AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${selected.severity === 'blocking' ? 'text-red-700' : 'text-amber-700'}`} /><div><h3 className="font-bold text-slate-950">{selected.message}</h3><p className="mt-1 text-sm text-slate-600">Source field: <code>{selected.field}</code></p></div></div></div></section>
          <EvidenceTrail raw={selected.rawValue} normalized={selected.suggestion ?? selected.normalizedValue ?? 'No automatic correction'} result={`${selected.severity}: ${selected.ruleCode.replaceAll('_', ' ')}`} decision="Awaiting your decision" />
          <section className="panel p-5 sm:p-6"><h3 className="font-bold text-slate-950">Resolve this issue</h3>{selected.field === 'record' ? <div className="mt-4"><p className="text-sm leading-6 text-slate-600">Record-level duplicate and collision issues cannot be silently changed. Exclude this row, or return to the supplier file and import a corrected identity.</p><button className="btn-danger mt-4" onClick={() => void excludeSelected()}><Trash2 className="h-4 w-4" />Exclude record</button></div> : <><label className="mt-4 block"><span className="field-label">Canonical value</span><input value={editValue} onChange={event => setEditValue(event.target.value)} /><span role="status" className="mt-2 block text-xs font-semibold text-green-700">{draftStatus}</span></label><div className="mt-4 flex flex-wrap gap-2">{selected.suggestion && <button className="btn-primary" onClick={() => void act('accept')}><CheckCircle2 className="h-4 w-4" />Accept suggestion</button>}<button className="btn-secondary" onClick={() => void act('edit')}><Edit3 className="h-4 w-4" />Save manual value</button>{selected.severity === 'warning' && <button className="btn-secondary" onClick={() => void act('ignore')}><SkipForward className="h-4 w-4" />Keep supplier value</button>}<button className="btn-danger" onClick={() => void excludeSelected()}><Trash2 className="h-4 w-4" />Exclude record</button></div></>}</section>
          {rawRow && <details className="panel p-5"><summary className="cursor-pointer text-sm font-bold text-slate-900">View complete supplier row</summary><dl className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(rawRow.values).map(([key, value]) => <div key={key} className="rounded-lg bg-slate-50 p-3"><dt className="text-xs font-bold text-slate-500">{key}</dt><dd className="mt-1 break-words font-mono text-xs text-slate-900">{value || '—'}</dd></div>)}</dl></details>}
        </main> : <EmptyState title="No issues match these filters" description="Change or clear a filter to see unresolved exceptions." />}</div>
    </>}
  </div>;
}
