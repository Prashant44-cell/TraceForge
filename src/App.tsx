import React, { useState } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import type { EnrichedProduct, KnowledgeGraph } from './types';
import { INITIAL_KNOWLEDGE_GRAPH, INITIAL_PRODUCTS } from './data/mockCatalog';
import { WorkbenchProvider } from './workbench/WorkbenchContext';
import { WorkbenchShell } from './workbench/WorkbenchShell';
import { WelcomeGate, WelcomePage } from './workbench/WelcomePage';
import { MemberGate, MemberProvider } from './workbench/MemberContext';
import { WorkspaceHome } from './workbench/pages/WorkspaceHome';
import { ImportsPage } from './workbench/pages/Imports';
import { ImportWizard } from './workbench/pages/ImportWizard';
import { BatchDetails } from './workbench/pages/BatchDetails';
import { ReviewQueue } from './workbench/pages/ReviewQueue';
import { CatalogPage } from './workbench/pages/Catalog';
import { RelationshipsPage } from './workbench/pages/Relationships';
import { ProfilePage } from './workbench/pages/Profile';
import { SettingsPage } from './workbench/pages/Settings';
import { EnrichmentPipelineView } from './components/Pipeline/EnrichmentPipelineView';
import { DocumentAIViewer } from './components/OCR/DocumentAIViewer';
import { KnowledgeGraphViewer } from './components/Graph/KnowledgeGraphViewer';
import { HITLReviewStudio } from './components/Review/HITLReviewStudio';
import { ProductCatalogView } from './components/Catalog/ProductCatalogView';
import { ApiSandboxView } from './components/Publishing/ApiSandboxView';
import { ContinuousMonitoringView } from './components/Monitoring/ContinuousMonitoringView';
import { ArchitectureDiagram } from './components/Diagrams/ArchitectureDiagram';
import { RadialUseCaseDiagram } from './components/Diagrams/RadialUseCaseDiagram';
import { SprintRoadmap } from './components/Diagrams/SprintRoadmap';
import { AiProductCopilot } from './components/Copilot/AiProductCopilot';

function LegacyDemo() {
  const { view } = useParams();
  const [products, setProducts] = useState<EnrichedProduct[]>(INITIAL_PRODUCTS);
  const [graph, setGraph] = useState<KnowledgeGraph>(INITIAL_KNOWLEDGE_GRAPH);
  const [selected, setSelected] = useState<EnrichedProduct | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotQuery, setCopilotQuery] = useState('');
  const addProduct = (product: EnrichedProduct) => {
    setProducts(current => [product, ...current]);
    setGraph(current => ({ ...current, nodes: [...current.nodes, { id: product.id, label: `${product.brand} ${product.part_number}`, type: 'Product', color: '#3b82f6', properties: { sku: product.canonical_sku, brand: product.brand } }] }));
  };
  const approve = (productId: string, resolved: Record<string, string>) => setProducts(current => current.map(product => product.id !== productId ? product : { ...product, attributes: Object.fromEntries(Object.entries(product.attributes).map(([key, attr]) => [key, resolved[key] ? { ...attr, value: resolved[key], status: 'verified' as const } : attr])), conflicts: [], status: 'published' as const, published_at: new Date().toISOString() }));
  let content: React.ReactNode;
  if (view === 'pipeline') content = <EnrichmentPipelineView onPipelineCompleted={addProduct} />;
  else if (view === 'ocr') content = <DocumentAIViewer documents={products.flatMap(product => product.sources)} />;
  else if (view === 'catalog') content = <ProductCatalogView products={products} onOpenCopilotWithQuery={query => { setCopilotQuery(query); setCopilotOpen(true); }} />;
  else if (view === 'graph') content = <KnowledgeGraphViewer graph={graph} />;
  else if (view === 'review') content = <HITLReviewStudio products={products} selectedProduct={selected} setSelectedProduct={setSelected} onApproveProduct={approve} />;
  else if (view === 'api') content = <ApiSandboxView />;
  else if (view === 'monitoring') content = <ContinuousMonitoringView />;
  else if (view === 'architecture') content = <ArchitectureDiagram />;
  else if (view === 'usecases') content = <RadialUseCaseDiagram />;
  else if (view === 'roadmap') content = <SprintRoadmap />;
  else return <Navigate to="/advanced/pipeline" replace />;
  return <div className="advanced-demo -m-4 min-h-[calc(100vh-112px)] rounded-xl bg-slate-50 p-4 text-slate-700 sm:-m-6 sm:p-6">{content}<AiProductCopilot isOpen={copilotOpen} onClose={() => setCopilotOpen(false)} initialQuery={copilotQuery} /></div>;
}

export default function App() {
  return <WorkbenchProvider><MemberProvider><Routes><Route path="welcome" element={<WelcomePage />} /><Route element={<WelcomeGate><MemberGate><WorkbenchShell /></MemberGate></WelcomeGate>}><Route index element={<WorkspaceHome />} /><Route path="imports" element={<ImportsPage />} /><Route path="imports/new" element={<ImportWizard />} /><Route path="imports/:batchId" element={<BatchDetails />} /><Route path="review" element={<ReviewQueue />} /><Route path="catalog" element={<CatalogPage />} /><Route path="relationships" element={<RelationshipsPage />} /><Route path="profile" element={<ProfilePage />} /><Route path="settings" element={<SettingsPage />} /><Route path="advanced/:view" element={<LegacyDemo />} /><Route path="*" element={<Navigate to="/" replace />} /></Route></Routes></MemberProvider></WorkbenchProvider>;
}
