import React from 'react';
import type { EnrichedProduct, NavigationTab } from '../../types';
import { 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Cpu, 
  ArrowUpRight, 
  BarChart3, 
  Activity,
  Layers,
  FileCheck,
  Database,
  CheckSquare,
  Sparkles
} from 'lucide-react';

interface OverviewDashboardProps {
  products: EnrichedProduct[];
  setActiveTab: (tab: NavigationTab) => void;
  onSelectProductForReview: (product: EnrichedProduct) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  products,
  setActiveTab,
  onSelectProductForReview
}) => {
  const publishedCount = products.filter(p => p.status === 'published').length;
  const autoApprovedCount = products.filter(p => p.status === 'auto_approved').length;
  const reviewNeededCount = products.filter(p => p.status === 'review_needed').length;
  const totalProducts = products.length;

  const reviewProducts = products.filter(p => p.status === 'review_needed');

  return (
    <div className="advanced-demo space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 p-6 border border-blue-500/20 shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Product Intelligence Pipeline v1.0</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Automated Product Enrichment & Knowledge Graph
            </h2>
            <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
              Ingests minimal product attributes (brand, part#, description) and automates RAG vector lookup, 
              Document AI OCR datasheet extraction, unit normalization, multi-source conflict checking, and human-in-the-loop verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('pipeline')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition-all active:scale-95"
            >
              <Zap className="w-4 h-4 text-cyan-300" />
              <span>Run Enrichment Pipeline</span>
            </button>
            <button
              onClick={() => setActiveTab('review_studio')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-xs border border-amber-500/30 transition-all active:scale-95"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Review Queue ({reviewNeededCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Attribute Extraction F1</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">94.2%</span>
            <span className="text-xs font-semibold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +2.4%
            </span>
          </div>
          <p className="text-[11px] text-slate-400">Precision: 95.8% | Recall: 92.6% vs ground truth</p>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Matching & Dedupe Rate</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">98.5%</span>
            <span className="text-xs font-semibold text-blue-400 flex items-center">
              Vector + RAG
            </span>
          </div>
          <p className="text-[11px] text-slate-400">Pinecone Vector DB + SKU Fuzzy Matcher</p>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Confidence Calibration</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">0.04 ECE</span>
            <span className="text-xs font-semibold text-indigo-400">
              High Calibration
            </span>
          </div>
          <p className="text-[11px] text-slate-400">High-confidence outputs require minimal review</p>
        </div>

        {/* KPI 4 */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">System Throughput & Latency</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">&lt; 95ms</span>
            <span className="text-xs font-semibold text-slate-400">API</span>
          </div>
          <p className="text-[11px] text-slate-400">OCR Ingestion: ~1.4s/page | LLM: ~500ms</p>
        </div>
      </div>

      {/* Pipeline Status Breakdown & Quick Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Distribution */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <h3 className="font-semibold text-sm text-white">Pipeline Execution & Approval Status</h3>
            </div>
            <span className="text-xs text-slate-400">Total Enriched: <strong className="text-white font-mono">{totalProducts}</strong></span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase">Published</span>
              <div className="text-2xl font-extrabold text-emerald-400 font-mono">{publishedCount}</div>
              <span className="text-[10px] text-slate-500">Live in PIM/ERP</span>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase">Auto-Approved</span>
              <div className="text-2xl font-extrabold text-blue-400 font-mono">{autoApprovedCount}</div>
              <span className="text-[10px] text-slate-500">Confidence &gt; 90%</span>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase">Review Needed</span>
              <div className="text-2xl font-extrabold text-amber-400 font-mono">{reviewNeededCount}</div>
              <span className="text-[10px] text-slate-500">Conflicts Flagged</span>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 text-center space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase">Avg Time-to-Publish</span>
              <div className="text-2xl font-extrabold text-indigo-400 font-mono">4.2 min</div>
              <span className="text-[10px] text-slate-500">85% reduction</span>
            </div>
          </div>

          {/* Conflict Review Attention Box */}
          {reviewProducts.length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Items Requiring Immediate Human Review ({reviewProducts.length})</span>
                </div>
                <button
                  onClick={() => setActiveTab('review_studio')}
                  className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1"
                >
                  <span>Open HITL Studio</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                {reviewProducts.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => {
                      onSelectProductForReview(p);
                      setActiveTab('review_studio');
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/80 border border-amber-500/20 hover:border-amber-500/50 cursor-pointer transition-all text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {p.part_number}
                      </div>
                      <span className="font-semibold text-white">{p.brand} - {p.short_description}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-amber-400">
                        {p.conflicts.length} conflict ({p.conflicts.map(c => c.field).join(', ')})
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                        {(p.confidence_score * 100).toFixed(0)}% conf
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Launchpad & Shortcuts */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-sm text-white">Platform Modules Launchpad</h3>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => setActiveTab('pipeline')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-blue-400">Run Ingestion Pipeline</h4>
                  <p className="text-[11px] text-slate-400">Input minimal fields & trigger auto-enrichment</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400" />
            </button>

            <button
              onClick={() => setActiveTab('document_ocr')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-indigo-400">Document AI & OCR Studio</h4>
                  <p className="text-[11px] text-slate-400">Inspect bounding boxes & extracted spec tables</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400" />
            </button>

            <button
              onClick={() => setActiveTab('knowledge_graph')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-emerald-400">Knowledge Graph Explorer</h4>
                  <p className="text-[11px] text-slate-400">Visualize nodes, RDF triples & relationships</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400" />
            </button>

            <button
              onClick={() => setActiveTab('api_sandbox')}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-amber-400">Publishing REST APIs</h4>
                  <p className="text-[11px] text-slate-400">Test live endpoints & PIM integration feeds</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
