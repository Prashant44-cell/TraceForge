import React, { useState } from 'react';
import { 
  Users, 
  Sparkles, 
  CheckSquare, 
  Radio, 
  Database, 
  UserCheck, 
  ShoppingBag,
  ArrowRight
} from 'lucide-react';

export const RadialUseCaseDiagram: React.FC = () => {
  const [selectedActor, setSelectedActor] = useState<string>('mgr');

  const actors = [
    {
      id: 'mgr',
      name: 'Product Manager',
      role: 'Business & Catalog Strategy',
      icon: UserCheck,
      color: 'from-blue-600 to-indigo-600',
      textColor: 'text-blue-400',
      borderColor: 'border-blue-500/40',
      usecases: [
        'Ingest minimal product metadata (brand, part#, description)',
        'Track business KPIs (time-to-publish, auto-approval rate)',
        'Approve bulk canonical catalog releases to PIM/ERP'
      ]
    },
    {
      id: 'data_mgr',
      name: 'Data Manager',
      role: 'Data Quality & Taxonomies',
      icon: Database,
      color: 'from-emerald-600 to-teal-600',
      textColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/40',
      usecases: [
        'Define unit conversion rules (°F->°C, inch->mm)',
        'Manage product taxonomy categories and attribute schemas',
        'Monitor duplicate resolution precision/recall rates'
      ]
    },
    {
      id: 'expert',
      name: 'Technical Expert (Reviewer)',
      role: 'HITL Conflict Resolution',
      icon: CheckSquare,
      color: 'from-amber-600 to-orange-600',
      textColor: 'text-amber-400',
      borderColor: 'border-amber-500/40',
      usecases: [
        'Review flagged low-confidence & multi-source conflicts',
        'Inspect side-by-side datasheet evidence and bounding boxes',
        'Override values and update Knowledge Graph canonical state'
      ]
    },
    {
      id: 'mfg',
      name: 'Manufacturer / Supplier',
      role: 'Data Feeds & Updates',
      icon: Radio,
      color: 'from-rose-600 to-pink-600',
      textColor: 'text-rose-400',
      borderColor: 'border-rose-500/40',
      usecases: [
        'Push datasheet updates via Webhook or RSS feeds',
        'Automate CAD drawing and PDF manual ingestion',
        'Trigger differential re-enrichment pipelines'
      ]
    },
    {
      id: 'cust',
      name: 'End Customer / Buyer',
      role: 'Consumer Experience',
      icon: ShoppingBag,
      color: 'from-cyan-600 to-blue-600',
      textColor: 'text-cyan-400',
      borderColor: 'border-cyan-500/40',
      usecases: [
        'Perform parametric search on e-commerce catalog',
        'Ask technical questions via RAG AI Copilot widget',
        'Compare product variant specifications side-by-side'
      ]
    }
  ];

  const currentActorObj = actors.find(a => a.id === selectedActor) || actors[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>Actor & Use-Case Radial Diagram</span>
          </h2>
          <p className="text-xs text-slate-400">
            Radial layout mapping 5 key actors (Manager, Expert, Supplier, Customer) to platform capabilities
          </p>
        </div>
      </div>

      {/* Radial Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Radial Wheel */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[480px] relative overflow-hidden">
          {/* Central System Hub Node */}
          <div className="z-10 w-44 h-44 rounded-full bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 border-4 border-cyan-400 p-4 flex flex-col items-center justify-center text-center shadow-2xl shadow-cyan-500/20">
            <Sparkles className="w-8 h-8 text-cyan-300 animate-pulse mb-1" />
            <h3 className="font-extrabold text-xs text-white leading-tight">
              AI PRODUCT INTELLIGENCE
            </h3>
            <span className="text-[10px] text-cyan-300 font-mono mt-1">Platform Core</span>
          </div>

          {/* Surrounding Radial Actor Nodes */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
            {actors.map(actor => {
              const ActorIcon = actor.icon;
              const isSelected = selectedActor === actor.id;

              return (
                <button
                  key={actor.id}
                  onClick={() => setSelectedActor(actor.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? `bg-slate-900 ${actor.borderColor} ring-2 ring-blue-500/40 shadow-lg`
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${actor.color} text-white`}>
                      <ActorIcon className="w-4 h-4" />
                    </div>
                    <span className={`text-[10px] font-mono font-bold ${actor.textColor}`}>
                      Actor
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{actor.name}</h4>
                    <p className="text-[10px] text-slate-400">{actor.role}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Actor Capability Details */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${currentActorObj.color} text-white shadow-md`}>
              {React.createElement(currentActorObj.icon, { className: 'w-5 h-5' })}
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Selected Persona</span>
              <h3 className="text-base font-extrabold text-white">{currentActorObj.name}</h3>
              <p className="text-xs text-slate-400">{currentActorObj.role}</p>
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-semibold text-slate-300 block">Primary Platform Interactions & Use-Cases:</span>
            <div className="space-y-2">
              {currentActorObj.usecases.map((uc, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-200">
                  <ArrowRight className={`w-4 h-4 shrink-0 mt-0.5 ${currentActorObj.textColor}`} />
                  <span>{uc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
