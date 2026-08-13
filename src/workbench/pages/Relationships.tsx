import { useMemo, useState } from 'react';
import { Box, Building2, FileInput, GitBranch, Search, Tag } from 'lucide-react';
import { useWorkbench } from '../WorkbenchContext';
import { EmptyState, LoadingScreen, PageHeading, StatusPill } from '../components';

type NodeType = 'Product' | 'Brand' | 'Category' | 'Import' | 'Specification';
interface GraphNode { id: string; label: string; type: NodeType; meta: string }
interface GraphEdge { source: string; target: string; label: string }

export function RelationshipsPage() {
  const { snapshot, loading } = useWorkbench();
  const [query, setQuery] = useState(''); const [type, setType] = useState<'All' | NodeType>('All'); const [selectedId, setSelectedId] = useState('');
  const graph = useMemo(() => {
    const nodes: GraphNode[] = []; const edges: GraphEdge[] = []; const seen = new Set<string>();
    const add = (node: GraphNode) => { if (!seen.has(node.id)) { nodes.push(node); seen.add(node.id); } };
    snapshot?.records.filter(record => record.state !== 'excluded').forEach(record => {
      const productId = `product:${record.id}`; const brandId = `brand:${record.brand}`; const categoryId = `category:${record.category || 'Uncategorized'}`; const importId = `import:${record.batchId}`;
      add({ id: productId, label: `${record.brand} ${record.partNumber}`, type: 'Product', meta: record.state });
      add({ id: brandId, label: record.brand || 'Missing brand', type: 'Brand', meta: `${snapshot.records.filter(item => item.brand === record.brand).length} records` });
      add({ id: categoryId, label: record.category || 'Uncategorized', type: 'Category', meta: 'Product classification' });
      add({ id: importId, label: snapshot.batches.find(batch => batch.id === record.batchId)?.fileName ?? 'Import batch', type: 'Import', meta: `Row ${record.rowNumber}` });
      edges.push({ source: productId, target: brandId, label: 'made by' }, { source: productId, target: categoryId, label: 'categorized under' }, { source: productId, target: importId, label: 'sourced from' });
      Object.entries(record.attributes).forEach(([name, attribute]) => {
        const specificationId = `spec:${record.id}:${name}`;
        add({ id: specificationId, label: `${name}: ${attribute.value}`, type: 'Specification', meta: `Supplier value: ${attribute.raw}` });
        edges.push({ source: productId, target: specificationId, label: 'has attribute' });
      });
    });
    return { nodes, edges };
  }, [snapshot]);
  if (loading || !snapshot) return <LoadingScreen />;
  if (!snapshot.records.length) return <div className="space-y-6"><PageHeading eyebrow="Catalog evidence" title="Relationships" description="See how products connect to brands, categories, and source imports." /><EmptyState title="No relationships yet" description="Import a supplier file first. The relationship map is generated from real catalog records, never demo nodes." /></div>;
  const visible = graph.nodes.filter(node => (type === 'All' || node.type === type) && (!query || node.label.toLowerCase().includes(query.toLowerCase())));
  const selected = graph.nodes.find(node => node.id === selectedId) ?? visible[0];
  const connections = selected ? graph.edges.filter(edge => edge.source === selected.id || edge.target === selected.id) : [];
  const Icon = ({ nodeType }: { nodeType: NodeType }) => nodeType === 'Product' ? <Box /> : nodeType === 'Brand' ? <Building2 /> : nodeType === 'Category' || nodeType === 'Specification' ? <Tag /> : <FileInput />;
  return <div className="space-y-6"><PageHeading eyebrow="Catalog evidence" title="Relationships" description="Explore the provenance structure generated from your local catalog: product, brand, category, and source import." />
    <section className="panel p-4"><div className="flex flex-col gap-3 sm:flex-row"><label className="flex-1"><span className="field-label">Search nodes</span><span className="relative block"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input className="pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search product, brand or source" /></span></label><label className="sm:w-56"><span className="field-label">Node type</span><select value={type} onChange={event => setType(event.target.value as 'All' | NodeType)}>{['All','Product','Brand','Category','Import','Specification'].map(item => <option key={item}>{item}</option>)}</select></label></div></section>
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]"><section className="panel min-h-[540px] overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="flex items-center gap-2 font-bold text-slate-950"><GitBranch className="h-4 w-4 text-sky-700" />Evidence map</h2><span className="text-xs font-semibold text-slate-500">{graph.nodes.length} nodes · {graph.edges.length} relationships</span></div><div className="grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">{visible.map(node => <button key={node.id} onClick={() => setSelectedId(node.id)} className={`group relative cursor-pointer rounded-xl border p-4 text-left transition-colors ${selected?.id === node.id ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300'}`}><span className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 [&>svg]:h-5 [&>svg]:w-5"><Icon nodeType={node.type} /></span><span className="min-w-0"><StatusPill kind={node.type === 'Product' ? 'info' : 'neutral'}>{node.type}</StatusPill><strong className="mt-2 block truncate text-sm text-slate-950">{node.label}</strong></span></span><span className="mt-3 block text-xs text-slate-500">{node.meta}</span></button>)}</div></section>
      <aside className="panel h-fit p-5"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Selected node</p>{selected ? <><h2 className="mt-2 text-lg font-bold text-slate-950">{selected.label}</h2><div className="mt-2"><StatusPill kind="info">{selected.type}</StatusPill></div><h3 className="mt-6 text-sm font-bold text-slate-900">Connected relationships ({connections.length})</h3><div className="mt-3 space-y-2">{connections.length ? connections.map((edge, index) => { const other = graph.nodes.find(node => node.id === (edge.source === selected.id ? edge.target : edge.source)); return <div key={`${edge.source}-${edge.target}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-3"><span className="block text-[11px] font-bold uppercase text-sky-700">{edge.label}</span><span className="mt-1 block text-sm font-semibold text-slate-900">{other?.label}</span></div> }) : <p className="text-sm text-slate-500">No visible connections.</p>}</div></> : <p className="mt-2 text-sm text-slate-600">Select a node to inspect its provenance.</p>}</aside></div>
  </div>;
}
