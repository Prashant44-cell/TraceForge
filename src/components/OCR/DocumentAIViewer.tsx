import React, { useState } from 'react';
import type { DocumentSource, OCRBlock } from '../../types';
import { 
  FileText, 
  Table, 
  Eye, 
  FileCode,
  Scan,
  Info
} from 'lucide-react';

interface DocumentAIViewerProps {
  documents: DocumentSource[];
}

export const DocumentAIViewer: React.FC<DocumentAIViewerProps> = ({ documents }) => {
  const [selectedDoc, setSelectedDoc] = useState<DocumentSource>(documents[0] || null);
  const [activePage, setActivePage] = useState<number>(1);
  const [selectedBlock, setSelectedBlock] = useState<OCRBlock | null>(null);

  if (!selectedDoc) {
    return <div className="text-slate-400 p-8 text-center">No documents ingested for OCR inspection.</div>;
  }

  const pageBlocks = selectedDoc.ocr_blocks.filter(b => b.page === activePage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Scan className="w-5 h-5 text-indigo-400" />
            <span>Document AI & OCR Inspection Studio</span>
          </h2>
          <p className="text-xs text-slate-400">
            Inspect OCR page layouts, bounding box coordinates, detected specification tables, and raw text
          </p>
        </div>

        {/* Document Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-400">Selected Doc:</label>
          <select
            value={selectedDoc.id}
            onChange={e => {
              const doc = documents.find(d => d.id === e.target.value);
              if (doc) {
                setSelectedDoc(doc);
                setActivePage(1);
                setSelectedBlock(null);
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
          >
            {documents.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.file_type.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Doc Overview & Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="glass-panel p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] uppercase text-slate-400 block font-mono">Document Type</span>
          <span className="font-semibold text-white capitalize">{selectedDoc.type}</span>
        </div>
        <div className="glass-panel p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] uppercase text-slate-400 block font-mono">Pages Count</span>
          <span className="font-semibold text-indigo-400">{selectedDoc.pages_count} Pages</span>
        </div>
        <div className="glass-panel p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] uppercase text-slate-400 block font-mono">OCR Reliability</span>
          <span className="font-semibold text-emerald-400 font-mono">{(selectedDoc.reliability_score * 100).toFixed(0)}%</span>
        </div>
        <div className="glass-panel p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] uppercase text-slate-400 block font-mono">Extracted Tables</span>
          <span className="font-semibold text-cyan-400">{selectedDoc.extracted_tables.length} Spec Tables</span>
        </div>
      </div>

      {/* Main OCR Visualizer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Pane: Visual PDF Bounding Box Viewer */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-400" />
              <h3 className="font-semibold text-sm text-white">Visual Bounding Box Overlay</h3>
            </div>
            {/* Page Controls */}
            <div className="flex items-center gap-2 text-xs">
              <button
                disabled={activePage <= 1}
                onClick={() => setActivePage(p => p - 1)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-300 disabled:opacity-40"
              >
                Prev Page
              </button>
              <span className="font-mono text-slate-400">Page {activePage} of {selectedDoc.pages_count}</span>
              <button
                disabled={activePage >= selectedDoc.pages_count}
                onClick={() => setActivePage(p => p + 1)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-300 disabled:opacity-40"
              >
                Next Page
              </button>
            </div>
          </div>

          {/* Simulated PDF Canvas Container */}
          <div className="relative w-full h-[450px] bg-slate-950 rounded-xl border border-slate-800/80 overflow-hidden flex flex-col p-6 font-mono text-xs shadow-inner">
            {/* Simulated Paper Background */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Header Document Title Mockup */}
            <div className="border-b border-slate-800 pb-3 mb-4 text-slate-400 text-[11px] flex justify-between">
              <span>{selectedDoc.name}</span>
              <span>CONFIDENTIAL TECHNICAL DOCUMENT</span>
            </div>

            {/* Bounding Box Overlays */}
            {pageBlocks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-2">
                <FileCode className="w-8 h-8 opacity-40" />
                <span>Raw page text available. No bounding boxes defined for Page {activePage}.</span>
              </div>
            ) : (
              <div className="relative flex-1 w-full h-full border border-slate-800/40 rounded bg-slate-900/40 p-4">
                {pageBlocks.map(block => {
                  const [x, y, w, h] = block.bbox;
                  const isSelected = selectedBlock?.id === block.id;

                  const colorMap = {
                    header: 'border-cyan-500 bg-cyan-500/10 text-cyan-300',
                    key_value: 'border-blue-500 bg-blue-500/10 text-blue-300',
                    table: 'border-emerald-500 bg-emerald-500/10 text-emerald-300',
                    paragraph: 'border-indigo-500 bg-indigo-500/10 text-indigo-300',
                    spec_list: 'border-amber-500 bg-amber-500/10 text-amber-300'
                  };

                  return (
                    <div
                      key={block.id}
                      onClick={() => setSelectedBlock(block)}
                      className={`absolute rounded border-2 transition-all cursor-pointer p-1.5 overflow-hidden text-[10px] font-mono leading-tight ${colorMap[block.type]} ${
                        isSelected ? 'ring-4 ring-cyan-400 border-cyan-400 z-20 scale-[1.01]' : 'hover:border-white z-10'
                      }`}
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${w}%`,
                        height: `${h}%`,
                      }}
                    >
                      <div className="flex items-center justify-between text-[9px] font-bold uppercase mb-0.5">
                        <span>{block.type}</span>
                        <span>{(block.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <p className="line-clamp-3 text-[9px] text-slate-200">{block.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="font-semibold text-slate-300">Bounding Box Legend:</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-cyan-500 inline-block" /> Header</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block" /> Key-Value</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> Spec Table</span>
          </div>
        </div>

        {/* Right Pane: Extracted Text & Spec Table Inspector */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Block Inspector */}
          {selectedBlock ? (
            <div className="glass-panel p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">OCR Block Inspector</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  {selectedBlock.type}
                </span>
              </div>
              <div className="text-xs text-slate-300 space-y-1 font-mono">
                <div>Confidence: <strong className="text-emerald-400">{(selectedBlock.confidence * 100).toFixed(1)}%</strong></div>
                <div>BBox [x, y, w, h]: <strong className="text-slate-400">[{selectedBlock.bbox.join(', ')}]</strong></div>
              </div>
              <div className="p-2.5 rounded bg-slate-900 text-xs font-mono text-cyan-200 border border-slate-800 whitespace-pre-wrap">
                {selectedBlock.text}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
              <span>Click any bounding box on the PDF canvas to inspect OCR metadata and confidence.</span>
            </div>
          )}

          {/* Parsed Spec Tables */}
          {selectedDoc.extracted_tables.length > 0 && (
            <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-white">Parsed Document AI Tables</h3>
              </div>

              {selectedDoc.extracted_tables.map(tbl => (
                <div key={tbl.id} className="space-y-2">
                  <span className="text-xs font-semibold text-slate-300 block">{tbl.title} (Page {tbl.page})</span>
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase">
                        <tr>
                          {tbl.headers.map((h, i) => (
                            <th key={i} className="p-2">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-300">
                        {tbl.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-900/50">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-2 text-cyan-300">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full Raw Document Text */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-semibold text-sm text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Full Ingested Text Stream</span>
            </h3>
            <div className="h-44 overflow-y-auto bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap">
              {selectedDoc.raw_text}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
