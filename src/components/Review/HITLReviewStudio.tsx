import React, { useState } from 'react';
import type { EnrichedProduct } from '../../types';
import confetti from 'canvas-confetti';
import { 
  CheckSquare, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  ShieldAlert, 
  RefreshCw
} from 'lucide-react';

interface HITLReviewStudioProps {
  products: EnrichedProduct[];
  selectedProduct: EnrichedProduct | null;
  setSelectedProduct: (product: EnrichedProduct | null) => void;
  onApproveProduct: (productId: string, resolvedAttributes: Record<string, string>) => void;
}

export const HITLReviewStudio: React.FC<HITLReviewStudioProps> = ({
  products,
  selectedProduct,
  setSelectedProduct,
  onApproveProduct
}) => {
  const reviewProducts = products.filter(p => p.status === 'review_needed' || p.conflicts.length > 0);
  const currentItem = selectedProduct || reviewProducts[0] || null;

  const [overrideForm, setOverrideForm] = useState<Record<string, string>>({});
  const [resolutionNotes, setResolutionNotes] = useState<string>('');

  if (!currentItem) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Review Queue is Empty!</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          All low-confidence and conflicting product attributes have been verified and published.
        </p>
      </div>
    );
  }

  const handleSelectValue = (field: string, val: string) => {
    setOverrideForm(prev => ({ ...prev, [field]: val }));
  };

  const handleConfirmApproval = () => {
    onApproveProduct(currentItem.id, overrideForm);
    confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-amber-400" />
            <span>Human-in-the-Loop (HITL) Review Studio</span>
          </h2>
          <p className="text-xs text-slate-400">
            Resolve multi-source attribute conflicts, review source citations, and approve canonical profiles
          </p>
        </div>

        {/* Item Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <span className="text-xs font-semibold text-slate-400 mr-1">Queue Items:</span>
          {reviewProducts.map(p => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedProduct(p);
                setOverrideForm({});
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all flex items-center gap-2 ${
                currentItem.id === p.id
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span>{p.part_number}</span>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Review Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Product Summary & Conflict Diff Viewer */}
        <div className="lg:col-span-8 space-y-6">
          {/* Item Meta Card */}
          <div className="glass-panel p-5 rounded-xl border border-amber-500/30 bg-amber-950/10 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {currentItem.part_number}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">{currentItem.brand}</span>
                </div>
                <h3 className="text-lg font-extrabold text-white mt-1">{currentItem.short_description}</h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase">Calibration Score</span>
                <span className="text-lg font-mono font-bold text-amber-400">
                  {(currentItem.confidence_score * 100).toFixed(0)}% Conf
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
              <div>Category: <strong className="text-slate-100">{currentItem.category}</strong></div>
              <div>Canonical SKU: <strong className="text-cyan-300 font-mono">{currentItem.canonical_sku}</strong></div>
            </div>
          </div>

          {/* Conflict Evidence Diff Panel */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Flagged Multi-Source Conflicts ({currentItem.conflicts.length})</span>
            </h3>

            {currentItem.conflicts.map(conflict => (
              <div key={conflict.field} className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <h4 className="font-semibold text-sm text-white">Discrepancy in Field: <span className="text-cyan-300 font-mono">[{conflict.field_label}]</span></h4>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 font-bold">
                    Severity: {conflict.severity}
                  </span>
                </div>

                {/* Side-by-Side Source Comparison Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {conflict.values.map((srcVal, idx) => {
                    const isSelected = (overrideForm[conflict.field] || currentItem.attributes[conflict.field]?.value) === srcVal.value;

                    return (
                      <div
                        key={idx}
                        onClick={() => handleSelectValue(conflict.field, srcVal.value)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 relative ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 ring-2 ring-blue-500/40'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-300">{srcVal.source}</span>
                          <span className="font-mono text-emerald-400 text-[11px]">
                            {(srcVal.confidence * 100).toFixed(0)}% Trust
                          </span>
                        </div>

                        <div className="text-xl font-extrabold font-mono text-white">
                          {srcVal.value}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                          <span>Doc ID: {srcVal.doc_id}</span>
                          <button
                            type="button"
                            className="text-blue-400 hover:underline flex items-center gap-1 font-medium"
                          >
                            <span>View Citation</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Value Override Input */}
                <div className="flex items-center gap-3 pt-2">
                  <label className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                    Selected Canonical Value:
                  </label>
                  <input
                    type="text"
                    value={overrideForm[conflict.field] ?? currentItem.attributes[conflict.field]?.value ?? ''}
                    onChange={e => handleSelectValue(conflict.field, e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Full Extracted Attributes List */}
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-white">All Extracted Attributes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {Object.values(currentItem.attributes).map(attr => (
                <div key={attr.key} className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{attr.label}</span>
                    <span className="font-mono font-semibold text-white">{attr.value}</span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    attr.status === 'conflicting' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {attr.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Approval Action Panel & Provenance Log */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel p-5 rounded-xl border border-emerald-500/30 bg-emerald-950/10 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Reviewer Action Panel</h3>
            </div>

            <p className="text-xs text-slate-300">
              Confirming approval will update the Knowledge Graph, write resolution provenance, and trigger publication to downstream PIM/ERP systems.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">Reviewer Notes (Optional):</label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={e => setResolutionNotes(e.target.value)}
                placeholder="Document reason for selecting canonical values..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve & Publish to PIM/ERP</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-trigger Source Discovery</span>
              </button>
            </div>
          </div>

          {/* Audit & Provenance History */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3">
            <h3 className="font-bold text-xs text-white uppercase tracking-wider font-mono">
              Audit & Provenance History
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto font-mono text-[11px]">
              {currentItem.provenance_history.map((log, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span>{log.actor}</span>
                    <span>{log.timestamp.substring(11, 19)}</span>
                  </div>
                  <div className="text-cyan-300 font-semibold">{log.action}</div>
                  <div className="text-slate-400 text-[10px]">{log.details}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
