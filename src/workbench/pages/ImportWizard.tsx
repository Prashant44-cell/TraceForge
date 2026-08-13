import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Download, FileJson, FileSpreadsheet, Loader2, UploadCloud } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CANONICAL_FIELDS, type CanonicalField, type ColumnMapping, type ParsedSupplierFile } from '../types';
import { MAX_FILE_SIZE, MAX_ROWS, parseSupplierFile, suggestMappings } from '../parser';
import { deleteRecoveryDraft, getRecoveryDraft, importBatch, saveRecoveryDraft } from '../db';
import { downloadSample } from '../exports';
import { PageHeading, StatusPill } from '../components';
import { useWorkbench } from '../WorkbenchContext';

export function ImportWizard() {
  const [parsed, setParsed] = useState<ParsedSupplierFile | null>(null);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { refresh } = useWorkbench();
  const mappedFields = new Set(mappings.map(mapping => mapping.canonicalField));
  const canCommit = mappedFields.has('brand') && mappedFields.has('part_number');
  const mappingFor = (header: string) => mappings.find(mapping => mapping.sourceColumn === header)?.canonicalField ?? '';
  const duplicateSelections = useMemo(() => mappings.length !== new Set(mappings.map(mapping => mapping.canonicalField)).size, [mappings]);

  useEffect(() => {
    let active = true;
    void getRecoveryDraft<{ parsed: ParsedSupplierFile; mappings: ColumnMapping[] }>('import:new').then(draft => {
      if (!active) return;
      if (draft) {
        setParsed(draft.payload.parsed); setMappings(draft.payload.mappings); setRecovered(true);
        setAutosaveStatus(`Recovered ${new Date(draft.updatedAt).toLocaleString()}`);
      }
      setDraftReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!draftReady || !parsed) return;
    setAutosaveStatus('Saving draft…');
    const timer = window.setTimeout(() => {
      void saveRecoveryDraft('import:new', 'import', { parsed, mappings }).then(() => setAutosaveStatus('Draft autosaved locally'));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draftReady, mappings, parsed]);

  async function chooseFile(file?: File) {
    if (!file) return;
    setBusy(true); setError('');
    try { const result = await parseSupplierFile(file); setParsed(result); setMappings(suggestMappings(result.headers)); setRecovered(false); }
    catch (cause) { setParsed(null); setError(cause instanceof Error ? cause.message : 'The file could not be read.'); }
    finally { setBusy(false); }
  }

  function setMapping(sourceColumn: string, field: CanonicalField | '') {
    setMappings(current => {
      const withoutSource = current.filter(mapping => mapping.sourceColumn !== sourceColumn);
      if (!field) return withoutSource;
      return [...withoutSource.filter(mapping => mapping.canonicalField !== field), { sourceColumn, canonicalField: field }];
    });
  }

  async function commit() {
    if (!parsed || !canCommit || duplicateSelections) return;
    setBusy(true); setError('');
    try { const batchId = await importBatch(parsed, mappings); await deleteRecoveryDraft('import:new'); await refresh(); navigate(`/imports/${batchId}`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Import failed without changing your workspace.'); }
    finally { setBusy(false); }
  }

  return <div className="space-y-6"><PageHeading eyebrow="Step 1 of 3" title="Import supplier catalog" description="Choose a CSV or JSON file, check the preview, and confirm how supplier columns map to TraceForge fields." actions={<Link className="btn-secondary" to="/imports"><ArrowLeft className="h-4 w-4" />Back to imports</Link>} />
    {recovered && <div role="status" className="alert-success"><CheckCircle2 className="h-5 w-5 shrink-0" /><span>Your unfinished import was recovered. Confirm the mappings and continue.</span></div>}
    {error && <div role="alert" className="alert-danger"><AlertTriangle className="h-5 w-5 shrink-0" /><span>{error}</span></div>}
    {!parsed ? <section className="panel p-5 sm:p-8"><button type="button" onClick={() => inputRef.current?.click()} onDrop={event => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); }} onDragOver={event => event.preventDefault()} className="flex min-h-72 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 text-center transition-colors hover:border-sky-500 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"><span className="rounded-2xl bg-white p-4 text-sky-700 shadow-sm"><UploadCloud className="h-8 w-8" /></span><strong className="mt-5 text-lg text-slate-950">Drop a supplier file here</strong><span className="mt-2 text-sm text-slate-600">or choose a CSV/JSON file from your device</span><span className="mt-4 text-xs font-semibold text-slate-500">Up to {MAX_FILE_SIZE / 1024 / 1024} MB · {MAX_ROWS.toLocaleString()} rows</span></button><input ref={inputRef} className="sr-only" type="file" accept=".csv,.json,text/csv,application/json" onChange={event => void chooseFile(event.target.files?.[0])} />
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3"><span className="text-sm text-slate-500">Need a safe example?</span><button className="text-link" onClick={() => downloadSample('csv')}><Download className="h-4 w-4" />Sample CSV</button><button className="text-link" onClick={() => downloadSample('json')}><Download className="h-4 w-4" />Sample JSON</button></div></section> : <>
      <section className="panel p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="rounded-xl bg-sky-50 p-3 text-sky-700">{parsed.format === 'csv' ? <FileSpreadsheet className="h-5 w-5" /> : <FileJson className="h-5 w-5" />}</span><div><strong className="block text-sm text-slate-950">{parsed.fileName}</strong><span className="text-xs text-slate-500">{parsed.rows.length} rows · {parsed.headers.length} columns · {(parsed.fileSize / 1024).toFixed(1)} KB</span></div></div><button className="btn-secondary" onClick={() => { setParsed(null); setMappings([]); setError(''); setRecovered(false); setAutosaveStatus(''); void deleteRecoveryDraft('import:new'); }}>Choose another file</button></div>{parsed.parseWarnings.length > 0 && <div className="mt-4"><StatusPill kind="warning">{parsed.parseWarnings.length} parser warning{parsed.parseWarnings.length === 1 ? '' : 's'}</StatusPill></div>}</section>
      <section className="panel p-5 sm:p-6"><div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-lg font-bold text-slate-950">Confirm column mapping</h2><p className="mt-1 text-sm text-slate-600">Brand and part number are required. One supplier column can map to one TraceForge field.</p></div><StatusPill kind={canCommit ? 'success' : 'warning'}>{canCommit ? 'Required fields mapped' : 'Required mappings missing'}</StatusPill></div><div className="mt-5 grid gap-3 lg:grid-cols-2">{parsed.headers.map(header => <label key={header} className="grid gap-2 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_1fr] sm:items-center"><span><strong className="block text-sm text-slate-900">{header}</strong><span className="mt-1 block max-w-52 truncate font-mono text-xs text-slate-500">{parsed.rows[0]?.[header] || 'Empty in first row'}</span></span><select value={mappingFor(header)} onChange={event => setMapping(header, event.target.value as CanonicalField | '')}><option value="">Do not import</option>{CANONICAL_FIELDS.map(field => <option key={field.id} value={field.id} disabled={mappedFields.has(field.id) && mappingFor(header) !== field.id}>{field.label}{field.required ? ' *' : ''}</option>)}</select></label>)}</div></section>
      <section className="panel overflow-hidden"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-bold text-slate-950">File preview</h2><p className="mt-1 text-xs text-slate-500">First five source rows. Original values will be preserved.</p></div><div className="table-wrap"><table><thead><tr><th>Row</th>{parsed.headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{parsed.rows.slice(0, 5).map((row, index) => <tr key={index}><td>{index + 2}</td>{parsed.headers.map(header => <td key={header}>{row[header]}</td>)}</tr>)}</tbody></table></div></section>
      <div className="sticky bottom-4 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center"><div><p className="text-sm text-slate-600">TraceForge will validate all {parsed.rows.length} rows in one durable local transaction.</p><span role="status" className="mt-1 block text-xs font-semibold text-green-700">{autosaveStatus}</span></div><button className="btn-primary" disabled={!canCommit || duplicateSelections || busy} onClick={() => void commit()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}Validate and create batch<ArrowRight className="h-4 w-4" /></button></div>
    </>}
    {busy && !parsed && <div role="status" className="flex items-center justify-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" />Reading file locally…</div>}
  </div>;
}
