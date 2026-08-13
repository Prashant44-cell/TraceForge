import { ArrowLeft, CheckCircle2, FileWarning, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useWorkbench } from '../WorkbenchContext';
import { publishReady } from '../db';
import { EmptyState, LoadingScreen, PageHeading, StatusPill } from '../components';

export function BatchDetails() {
  const { batchId } = useParams();
  const { snapshot, loading, refresh } = useWorkbench();
  if (loading || !snapshot) return <LoadingScreen />;
  const batch = snapshot.batches.find(item => item.id === batchId);
  if (!batch) return <EmptyState title="Import not found" description="This import may have been removed from the local workspace." action={<Link className="btn-secondary" to="/imports">Back to imports</Link>} />;
  const records = snapshot.records.filter(record => record.batchId === batch.id);
  const issues = snapshot.issues.filter(issue => issue.batchId === batch.id && issue.resolution === 'open');
  return <div className="space-y-6"><PageHeading eyebrow="Import result" title={batch.fileName} description={`${batch.totalRows} supplier records validated on ${new Date(batch.createdAt).toLocaleString()}.`} actions={<><Link className="btn-secondary" to="/imports"><ArrowLeft className="h-4 w-4" />All imports</Link>{batch.readyCount > 0 && <button className="btn-primary" onClick={async () => { await publishReady(batch.id); await refresh(); }}><Send className="h-4 w-4" />Publish {batch.readyCount} ready</button>}</>} />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Total records', batch.totalRows, 'neutral'],['Ready', batch.readyCount, 'success'],['Blocking issues', batch.blockingCount, batch.blockingCount ? 'danger' : 'success'],['Published', batch.publishedCount, 'info']].map(([label, value, kind]) => <article className="panel p-5" key={String(label)}><span className="text-sm font-semibold text-slate-600">{label}</span><strong className="mt-3 block text-3xl text-slate-950">{value}</strong><div className="mt-2"><StatusPill kind={kind as 'neutral'|'success'|'danger'|'info'}>{label}</StatusPill></div></article>)}</section>
    {issues.length > 0 && <div className="alert-warning"><FileWarning className="h-5 w-5 shrink-0" /><span><strong>{issues.length} open issue{issues.length === 1 ? '' : 's'}.</strong> Review blocking problems before publishing every record.</span><Link className="ml-auto font-bold underline" to={`/review?batch=${batch.id}`}>Open review queue</Link></div>}
    {issues.length === 0 && batch.status !== 'published' && <div className="alert-success"><CheckCircle2 className="h-5 w-5" /><span>Validation is complete. All records in this batch are ready to publish.</span></div>}
    <div className="panel overflow-hidden"><div className="table-wrap"><table><thead><tr><th>Row</th><th>Product</th><th>Category</th><th>Issues</th><th>Status</th></tr></thead><tbody>{records.map(record => { const count = issues.filter(issue => issue.recordId === record.id).length; return <tr key={record.id}><td>{record.rowNumber}</td><td><strong>{record.brand || 'Missing brand'} {record.partNumber || 'Missing part number'}</strong><span className="subtext">{record.description || 'No description supplied'}</span></td><td>{record.category || 'Uncategorized'}</td><td>{count}</td><td><StatusPill kind={record.state === 'published' ? 'success' : record.state === 'ready' ? 'info' : record.state === 'excluded' ? 'neutral' : 'danger'}>{record.state.replace('_', ' ')}</StatusPill></td></tr> })}</tbody></table></div></div>
  </div>;
}
