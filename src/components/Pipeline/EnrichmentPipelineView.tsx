import React, { useState } from 'react';
import type { ProductInput, EnrichedProduct, PipelineStatus } from '../../types';
import { runProductEnrichmentPipeline } from '../../services/enrichmentPipeline';
import confetti from 'canvas-confetti';
import { 
  Zap, 
  Search, 
  FileText, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2,
  Sparkles,
  Terminal,
  Database,
  Code2
} from 'lucide-react';

interface EnrichmentPipelineViewProps {
  onPipelineCompleted: (product: EnrichedProduct) => void;
}

export const EnrichmentPipelineView: React.FC<EnrichmentPipelineViewProps> = ({
  onPipelineCompleted
}) => {
  const [inputForm, setInputForm] = useState<ProductInput>({
    brand: 'AcmeCo',
    part_number: 'AC9988',
    short_description: '24V Brushless Servo Motor with Optical Encoder',
    existing_sku: ''
  });

  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<PipelineStatus>('draft');
  const [progressPct, setProgressPct] = useState(0);
  const [logMessages, setLogMessages] = useState<{ timestamp: string; text: string; step: PipelineStatus }[]>([]);
  const [resultProduct, setResultProduct] = useState<EnrichedProduct | null>(null);

  const sampleInputs: { label: string; data: ProductInput }[] = [
    {
      label: 'AcmeCo Servo Motor (New SKU)',
      data: {
        brand: 'AcmeCo',
        part_number: 'AC9988',
        short_description: '24V Brushless Servo Motor 4000 RPM with Optical Encoder',
        existing_sku: ''
      }
    },
    {
      label: 'Siemens S7-1500 Controller',
      data: {
        brand: 'Siemens',
        part_number: '6ES7511-1AK02-0AB0',
        short_description: 'SIMATIC S7-1500 CPU 1511-1 PN Compact Automation PLC',
        existing_sku: 'SKU-SIE-S71511'
      }
    },
    {
      label: 'Schneider Industrial Relay',
      data: {
        brand: 'Schneider Electric',
        part_number: 'RXM4AB2BD',
        short_description: 'Miniature Plug-in Relay 4 C/O 24V DC 6A LED Indicator',
        existing_sku: ''
      }
    }
  ];

  const handleStartPipeline = async () => {
    if (!inputForm.brand || !inputForm.part_number) return;

    setIsRunning(true);
    setCurrentStep('ingesting');
    setProgressPct(5);
    setLogMessages([{ timestamp: new Date().toLocaleTimeString(), text: 'Pipeline initialized.', step: 'ingesting' }]);
    setResultProduct(null);

    try {
      const finalProduct = await runProductEnrichmentPipeline(inputForm, (step, message, pct, productPartial) => {
        setCurrentStep(step);
        setProgressPct(pct);
        setLogMessages(prev => [
          ...prev,
          { timestamp: new Date().toLocaleTimeString(), text: message, step }
        ]);
        if (productPartial) {
          setResultProduct(productPartial as EnrichedProduct);
        }
      });

      setResultProduct(finalProduct);
      setIsRunning(false);
      onPipelineCompleted(finalProduct);

      if (finalProduct.status === 'auto_approved') {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error(err);
      setIsRunning(false);
    }
  };

  const stepsList: { id: PipelineStatus; title: string; desc: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'ingesting', title: '1. Ingestion & Preprocess', desc: 'Validate inputs & vector dedupe match', icon: Search },
    { id: 'source_discovery', title: '2. Source Discovery', desc: 'Scrape vendor sites & RAG document lookup', icon: Database },
    { id: 'ocr_processing', title: '3. Document AI & OCR', desc: 'Parse text, bounding boxes & spec tables', icon: FileText },
    { id: 'ai_extraction', title: '4. AI Extraction', desc: 'LLM grounded attribute parsing', icon: Cpu },
    { id: 'normalizing', title: '5. Normalization', desc: 'Unit standardizing & taxonomy placing', icon: Code2 },
    { id: 'validating', title: '6. Validation & Conflicts', desc: 'Cross-source comparison & rule check', icon: AlertTriangle },
    { id: 'auto_approved', title: '7. Workflow Routing', desc: 'Auto-Approve vs Route to Review Queue', icon: CheckCircle2 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-400" />
            <span>Automated Product Enrichment Pipeline</span>
          </h2>
          <p className="text-xs text-slate-400">
            Submit minimal product metadata to initiate end-to-end multi-agent enrichment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Form & Sample Picker */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
            <h3 className="font-semibold text-sm text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Minimal Input Payload</span>
            </h3>

            {/* Quick Sample Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400 uppercase">Load Preset Sample:</label>
              <div className="flex flex-wrap gap-1.5">
                {sampleInputs.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInputForm(sample.data)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 font-medium transition-all"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form Fields */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Brand Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={inputForm.brand}
                  onChange={e => setInputForm({ ...inputForm, brand: e.target.value })}
                  placeholder="e.g. AcmeCo"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Part / Model Number <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={inputForm.part_number}
                  onChange={e => setInputForm({ ...inputForm, part_number: e.target.value })}
                  placeholder="e.g. AC1234"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={inputForm.short_description}
                  onChange={e => setInputForm({ ...inputForm, short_description: e.target.value })}
                  placeholder="Brief summary of product specs or features..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Existing Catalog SKU (Optional)
                </label>
                <input
                  type="text"
                  value={inputForm.existing_sku || ''}
                  onChange={e => setInputForm({ ...inputForm, existing_sku: e.target.value })}
                  placeholder="e.g. SKU-10029"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <button
                type="button"
                disabled={isRunning || !inputForm.brand || !inputForm.part_number}
                onClick={handleStartPipeline}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition-all active:scale-95 mt-2"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
                    <span>Processing Pipeline ({progressPct}%)...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-cyan-300" />
                    <span>Execute Product Enrichment</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Real-time Execution Log Console */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
                <Terminal className="w-3.5 h-3.5 text-blue-400" />
                Pipeline Event Stream
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Async Stream</span>
            </div>
            <div className="h-44 overflow-y-auto bg-slate-950/80 rounded-lg p-3 font-mono text-[11px] space-y-1.5 border border-slate-800/80">
              {logMessages.length === 0 ? (
                <div className="text-slate-600 italic">No pipeline events recorded yet. Click Execute above.</div>
              ) : (
                logMessages.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-300 leading-tight">
                    <span className="text-slate-500 text-[10px] shrink-0">[{log.timestamp}]</span>
                    <span className="text-cyan-400 font-semibold text-[10px] uppercase shrink-0">[{log.step}]</span>
                    <span className="text-slate-300">{log.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Pipeline Stepper & Result Card */}
        <div className="lg:col-span-7 space-y-4">
          {/* Progress Bar */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Pipeline Execution Progress</span>
              <span className="font-mono text-blue-400 font-bold">{progressPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Pipeline Stage Cards */}
          <div className="grid grid-cols-1 gap-2.5">
            {stepsList.map((stepItem, idx) => {
              const StepIcon = stepItem.icon;
              const isCurrent = currentStep === stepItem.id;
              const isCompleted = progressPct === 100 || (idx < stepsList.findIndex(s => s.id === currentStep));

              return (
                <div
                  key={stepItem.id}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isCurrent
                      ? 'bg-blue-500/10 border-blue-500/40 shadow-md shadow-blue-500/10'
                      : isCompleted
                      ? 'bg-slate-900/60 border-slate-800 opacity-90'
                      : 'bg-slate-950/40 border-slate-800/60 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isCurrent
                        ? 'bg-blue-500 text-white animate-pulse'
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-slate-800 text-slate-500'
                    }`}>
                      {isCurrent ? <Loader2 className="w-4 h-4 animate-spin" /> : <StepIcon className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-white">{stepItem.title}</h4>
                      <p className="text-[11px] text-slate-400">{stepItem.desc}</p>
                    </div>
                  </div>

                  <div>
                    {isCompleted ? (
                      <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Done
                      </span>
                    ) : isCurrent ? (
                      <span className="text-[11px] font-semibold text-blue-400 flex items-center gap-1 animate-pulse">
                        Processing...
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-600">Pending</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pipeline Result Summary */}
          {resultProduct && (
            <div className="glass-panel p-5 rounded-xl border border-blue-500/30 bg-blue-950/20 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h3 className="font-bold text-sm text-white">Enriched Product Output Profile</h3>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                  resultProduct.status === 'auto_approved'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  STATUS: {resultProduct.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Canonical SKU</span>
                  <span className="font-mono font-bold text-white text-xs">{resultProduct.canonical_sku}</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Overall Confidence</span>
                  <span className="font-mono font-bold text-emerald-400 text-xs">{(resultProduct.confidence_score * 100).toFixed(0)}%</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Extracted Attributes</span>
                  <span className="font-mono font-bold text-blue-400 text-xs">{Object.keys(resultProduct.attributes).length} fields</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Sources Processed</span>
                  <span className="font-mono font-bold text-indigo-400 text-xs">{resultProduct.sources.length} docs</span>
                </div>
              </div>

              {/* Extracted Attributes Preview Table */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Extracted Attributes & Source Grounding:</span>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase font-mono">
                      <tr>
                        <th className="p-2">Attribute</th>
                        <th className="p-2">Extracted Value</th>
                        <th className="p-2">Confidence</th>
                        <th className="p-2">Source Citation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {Object.values(resultProduct.attributes).map(attr => (
                        <tr key={attr.key} className="hover:bg-slate-900/50">
                          <td className="p-2 font-medium text-slate-200">{attr.label}</td>
                          <td className="p-2 font-mono text-cyan-300">{attr.value}</td>
                          <td className="p-2 font-mono">
                            <span className={attr.confidence >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}>
                              {(attr.confidence * 100).toFixed(0)}%
                            </span>
                          </td>
                          <td className="p-2 text-[11px] text-slate-400 truncate max-w-[150px]">
                            {attr.source_doc_name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
