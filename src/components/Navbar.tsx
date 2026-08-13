import React from 'react';
import type { NavigationTab } from '../types';
import { 
  LayoutDashboard, 
  Workflow, 
  Search, 
  FileText, 
  Network, 
  CheckSquare, 
  Terminal, 
  Radio, 
  Layers, 
  Users, 
  Calendar,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

interface NavbarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  reviewCount: number;
  onOpenCopilot: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  reviewCount,
  onOpenCopilot
}) => {
  const mainNavItems: { id: NavigationTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Enrichment Pipeline', icon: Workflow },
    { id: 'catalog', label: 'Catalog & Search', icon: Search },
    { id: 'review_studio', label: 'HITL Review Studio', icon: CheckSquare, badge: reviewCount },
    { id: 'document_ocr', label: 'Document AI & OCR', icon: FileText },
    { id: 'knowledge_graph', label: 'Knowledge Graph', icon: Network },
    { id: 'api_sandbox', label: 'Publishing APIs', icon: Terminal },
    { id: 'monitoring', label: 'Supplier Monitor', icon: Radio },
  ];

  const diagramNavItems: { id: NavigationTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'architecture', label: 'System Architecture', icon: Layers },
    { id: 'usecases', label: 'Actor Use-Cases', icon: Users },
    { id: 'roadmap', label: 'Sprint Roadmap', icon: Calendar },
  ];

  return (
    <header className="advanced-demo sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Header Row */}
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 font-bold">
            <Sparkles className="w-5 h-5 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base tracking-tight text-white font-mono">
                PRODUCT<span className="text-blue-500">IQ</span> AI
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
                MVP v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400">AI-Powered Product Data Enrichment & Knowledge Graph Platform</p>
          </div>
        </div>

        {/* System Health Status & AI Copilot Trigger */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-4 text-xs bg-slate-900/80 px-3.5 py-1.5 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Engine Status: <strong className="text-slate-200">Active (RAG + Document AI)</strong></span>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div className="text-slate-400">
              Extraction F1: <strong className="text-emerald-400 font-mono">94.2%</strong>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div className="text-slate-400">
              Auto-Approve Rate: <strong className="text-blue-400 font-mono">78.5%</strong>
            </div>
          </div>

          <button
            onClick={onOpenCopilot}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
            <span>AI Copilot</span>
          </button>
        </div>
      </div>

      {/* Navigation Bar Row */}
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 flex items-center justify-between border-t border-slate-800/50 overflow-x-auto scrollbar-none">
        <nav className="flex items-center gap-1 py-1.5">
          {mainNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 ml-1">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* System Diagram & Architectural Views */}
        <div className="flex items-center gap-1 pl-4 border-l border-slate-800/60 py-1.5">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mr-1 hidden lg:inline">
            Diagrams:
          </span>
          {diagramNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
