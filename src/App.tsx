import React, { useState } from 'react';
import type { NavigationTab, EnrichedProduct, KnowledgeGraph } from './types';
import { INITIAL_PRODUCTS, INITIAL_KNOWLEDGE_GRAPH } from './data/mockCatalog';

import { Navbar } from './components/Navbar';
import { OverviewDashboard } from './components/Dashboard/OverviewDashboard';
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

export const App: React.FC = () => {
  const [products, setProducts] = useState<EnrichedProduct[]>(INITIAL_PRODUCTS);
  const [knowledgeGraph, setKnowledgeGraph] = useState<KnowledgeGraph>(INITIAL_KNOWLEDGE_GRAPH);
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [selectedReviewProduct, setSelectedReviewProduct] = useState<EnrichedProduct | null>(null);

  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [copilotInitialQuery, setCopilotInitialQuery] = useState<string>('');

  const reviewCount = products.filter(p => p.status === 'review_needed').length;

  const handlePipelineCompleted = (newProduct: EnrichedProduct) => {
    setProducts(prev => [newProduct, ...prev]);

    // Update Knowledge Graph
    setKnowledgeGraph(prev => {
      const newNodeId = newProduct.id;
      const updatedNodes = [
        ...prev.nodes,
        {
          id: newNodeId,
          label: `${newProduct.brand} ${newProduct.part_number}`,
          type: 'Product' as const,
          color: '#3b82f6',
          properties: { sku: newProduct.canonical_sku, brand: newProduct.brand }
        }
      ];

      return {
        ...prev,
        nodes: updatedNodes
      };
    });
  };

  const handleApproveProduct = (productId: string, resolvedAttributes: Record<string, string>) => {
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;

      const updatedAttrs = { ...p.attributes };
      Object.entries(resolvedAttributes).forEach(([key, val]) => {
        if (updatedAttrs[key]) {
          updatedAttrs[key] = {
            ...updatedAttrs[key],
            value: val,
            status: 'verified',
            confidence: 0.99
          };
        }
      });

      return {
        ...p,
        attributes: updatedAttrs,
        conflicts: [],
        status: 'published',
        confidence_score: 0.99,
        published_at: new Date().toISOString(),
        provenance_history: [
          ...p.provenance_history,
          {
            timestamp: new Date().toISOString(),
            action: 'Approved & Published',
            actor: 'Human Reviewer (HITL Studio)',
            details: 'Resolved conflicts and published canonical profile to PIM/ERP'
          }
        ]
      };
    }));
  };

  const handleOpenCopilotWithQuery = (q: string) => {
    setCopilotInitialQuery(q);
    setIsCopilotOpen(true);
  };

  // Collect all documents across products for OCR Viewer
  const allDocuments = products.flatMap(p => p.sources);

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        reviewCount={reviewCount}
        onOpenCopilot={() => {
          setCopilotInitialQuery('');
          setIsCopilotOpen(true);
        }}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 sm:p-6">
        {activeTab === 'overview' && (
          <OverviewDashboard
            products={products}
            setActiveTab={setActiveTab}
            onSelectProductForReview={prod => setSelectedReviewProduct(prod)}
          />
        )}

        {activeTab === 'pipeline' && (
          <EnrichmentPipelineView
            onPipelineCompleted={handlePipelineCompleted}
          />
        )}

        {activeTab === 'catalog' && (
          <ProductCatalogView
            products={products}
            onOpenCopilotWithQuery={handleOpenCopilotWithQuery}
          />
        )}

        {activeTab === 'document_ocr' && (
          <DocumentAIViewer
            documents={allDocuments}
          />
        )}

        {activeTab === 'knowledge_graph' && (
          <KnowledgeGraphViewer
            graph={knowledgeGraph}
          />
        )}

        {activeTab === 'review_studio' && (
          <HITLReviewStudio
            products={products}
            selectedProduct={selectedReviewProduct}
            setSelectedProduct={setSelectedReviewProduct}
            onApproveProduct={handleApproveProduct}
          />
        )}

        {activeTab === 'api_sandbox' && (
          <ApiSandboxView />
        )}

        {activeTab === 'monitoring' && (
          <ContinuousMonitoringView />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureDiagram />
        )}

        {activeTab === 'usecases' && (
          <RadialUseCaseDiagram />
        )}

        {activeTab === 'roadmap' && (
          <SprintRoadmap />
        )}
      </main>

      {/* AI Copilot Chat Widget */}
      <AiProductCopilot
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        initialQuery={copilotInitialQuery}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0b0f19] py-4 px-6 text-center text-xs text-slate-400">
        <div className="max-w-[1700px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AI-Powered Product Intelligence Platform MVP &bull; 8–12-Week Delivery Blueprint</span>
          <span className="font-mono text-[11px]">RAG Vector DB + Document AI OCR + Knowledge Graph + HITL Studio</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
