import React, { useState } from 'react';
import { 
  Layers, 
  ArrowRight, 
  RefreshCw, 
  Network
} from 'lucide-react';

export const ArchitectureDiagram: React.FC = () => {
  const [activeModule, setActiveModule] = useState<string | null>(null);

  const leftModules = [
    { id: 'm1', name: 'User Input API / Catalog Interface', tech: 'FastAPI / Node REST (JSON)', desc: 'Validates & normalizes minimal inputs (brand, part#, short_desc)' },
    { id: 'm2', name: 'Product Identification & Matching', tech: 'Pinecone Vector DB + RAG', desc: 'Resolves duplicate SKUs via cosine similarity & fuzzy match' },
    { id: 'm3', name: 'Source Discovery Engine', tech: 'Python Scrapy + Web Scraping + RAG', desc: 'Crawls vendor sites, datasheets, manuals & ERP endpoints' },
    { id: 'm4', name: 'Document Ingestion & OCR (Document AI)', tech: 'Google Document AI / AWS Textract', desc: 'Parses PDFs/scans into text blocks & spec tables with BBoxes' },
    { id: 'm5', name: 'AI Attribute Extraction', tech: 'GPT-4o / Claude LLM + Vision', desc: 'Extracts dimensions, materials & specs with source grounding' },
    { id: 'm6', name: 'Data Normalization & Classification', tech: 'Ontology Rules + Vector Taxonomy', desc: 'Converts units (inch->mm, °F->°C) & maps taxonomy trees' },
  ];

  const rightModules = [
    { id: 'm7', name: 'Validation & Conflict Detection Engine', tech: 'Multi-source Rule Engine + Drools', desc: 'Cross-checks multi-source attributes and detects spec conflicts' },
    { id: 'm8', name: 'Confidence Scoring & Routing', tech: 'ECE Calibrated Classifier', desc: 'Decides auto-approval (conf > 90%) vs HITL Review Queue' },
    { id: 'm9', name: 'Human-in-the-Loop Review Studio', tech: 'React HITL Workspace', desc: 'Displays side-by-side evidence diffs for editor overrides' },
    { id: 'm10', name: 'Product Profile Publishing APIs', tech: 'GraphQL / REST Pub-Sub (Kafka)', desc: 'Exports canonical profiles to PIM, ERP, & ElasticSearch' },
    { id: 'm11', name: 'Continuous Supplier Monitoring', tech: 'Cron / Webhooks / Airflow', desc: 'Watches supplier feeds and triggers differential re-enrichment' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Two-Column Left-to-Right System Architecture</span>
          </h2>
          <p className="text-xs text-slate-400">
            Interactive visualization showing Product Understanding Pipeline flowing into Trust & Delivery Engine with central Knowledge Graph
          </p>
        </div>
      </div>

      {/* Main Architecture Diagram Container */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-center">
          {/* Left Column: Product Understanding Pipeline */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3 rounded-xl bg-blue-900/30 border border-blue-500/30 text-center space-y-1">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">Pillar 1: Product Understanding</span>
              <p className="text-[11px] text-slate-300">Raw Ingestion & AI Attribute Parsing</p>
            </div>

            <div className="space-y-2">
              {leftModules.map((mod, idx) => (
                <div
                  key={mod.id}
                  onMouseEnter={() => setActiveModule(mod.id)}
                  onMouseLeave={() => setActiveModule(null)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    activeModule === mod.id
                      ? 'bg-blue-600/20 border-blue-400 shadow-lg shadow-blue-500/10'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{idx + 1}. {mod.name}</span>
                    <span className="text-[10px] font-mono text-cyan-300 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
                      {mod.tech}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{mod.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Central Column: Knowledge Graph Core Hub */}
          <div className="lg:col-span-1 flex flex-col items-center justify-center space-y-3 py-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-bold shadow-xl shadow-emerald-500/20 animate-pulse border-2 border-emerald-300">
              <Network className="w-8 h-8 text-white" />
            </div>
            <span className="text-center font-bold text-xs text-emerald-400 uppercase tracking-wider font-mono">
              Knowledge Graph DB
            </span>
            <span className="text-[9px] text-slate-400 text-center font-mono">(Neo4j / Neptune)</span>
            <ArrowRight className="w-5 h-5 text-emerald-400 animate-bounce hidden lg:block" />
          </div>

          {/* Right Column: Trust & Delivery Engine */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3 rounded-xl bg-indigo-900/30 border border-indigo-500/30 text-center space-y-1">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Pillar 2: Trust & Delivery</span>
              <p className="text-[11px] text-slate-300">Validation, HITL Review & Publishing</p>
            </div>

            <div className="space-y-2">
              {rightModules.map((mod, idx) => (
                <div
                  key={mod.id}
                  onMouseEnter={() => setActiveModule(mod.id)}
                  onMouseLeave={() => setActiveModule(null)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    activeModule === mod.id
                      ? 'bg-indigo-600/20 border-indigo-400 shadow-lg shadow-indigo-500/10'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{idx + 7}. {mod.name}</span>
                    <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                      {mod.tech}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{mod.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Feedback Loop Banner */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-semibold">
            <RefreshCw className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Continuous Feedback Loop: Human Review Corrections & New Supplier Feeds automatically fine-tune RAG Embeddings & Extraction Rules.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
