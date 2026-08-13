import { ArrowRight, FileUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorkbench } from '../WorkbenchContext';
import { EmptyState, LoadingScreen, PageHeading, StatusPill } from '../components';

export function ImportsPage() {
  const { snapshot, loading } = useWorkbench();
  if (loading || !snapshot) return <LoadingScreen />;
  return <div className="space-y-6"><PageHeading eyebrow="Operational history" title="Imports" description="Every supplier file is stored with its mapping, row counts, validation outcome, and publication state." actions={<Link className="btn-primary" to="/imports/new"><FileUp className="h-4 w-4" />New import</Link>} />{snapshot.batches.length === 0 ? <EmptyState title="No imports yet" description="Import a supplier CSV or JSON file to create your first reviewable batch." action={<Link className="btn-primary" to="/imports/new">Import catalog</Link>} /> : <div className="panel overflow-hidden"><div className="table-wrap"><table><thead><tr><th>Supplier file</th><th>Imported</th><th>Records</th><th>Open issues</th><th>Status</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>{snapshot.batches.map(batch => <tr key={batch.id}><td><strong>{batch.fileName}</strong><span className="subtext">{batch.format.toUpperCase()} · {(batch.fileSize / 1024).toFixed(1)} KB</span></td><td>{new Date(batch.createdAt).toLocaleString()}</td><td>{batch.totalRows}</td><td>{batch.issueCount}</td><td><StatusPill kind={batch.status === 'published' ? 'success' : batch.blockingCount ? 'danger' : 'info'}>{batch.status.replace('_', ' ')}</StatusPill></td><td><Link className="icon-btn" aria-label={`Open ${batch.fileName}`} to={`/imports/${batch.id}`}><ArrowRight className="h-4 w-4" /></Link></td></tr>)}</tbody></table></div></div>}</div>;
}
