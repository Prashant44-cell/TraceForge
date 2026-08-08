import React, { useState } from 'react';
import { 
  Calendar, 
  CheckCircle2
} from 'lucide-react';

export const SprintRoadmap: React.FC = () => {
  const [activeSprint, setActiveSprint] = useState<number>(1);

  const sprints = [
    {
      number: 1,
      name: 'Sprint 1: Setup & Design',
      dates: 'Aug 16 – Sep 06, 2026',
      duration: '3 Weeks',
      status: 'completed',
      progress: 100,
      goals: [
        'Finalize requirements & functional architecture specs',
        'Set up GitHub repository, CI/CD pipeline & Docker containers',
        'Implement base REST APIs & authentication services',
        'Draft OpenAPI Section 8 endpoints specification'
      ]
    },
    {
      number: 2,
      name: 'Sprint 2: Core Pipeline',
      dates: 'Sep 07 – Sep 27, 2026',
      duration: '3 Weeks',
      status: 'in_progress',
      progress: 75,
      goals: [
        'Build Document AI OCR ingestion service (Google Document AI / AWS Textract)',
        'Develop LLM attribute extraction microservice with schema prompts',
        'Set up Pinecone vector database & RAG search index',
        'Prototype bounding box visual parser & table extractor'
      ]
    },
    {
      number: 3,
      name: 'Sprint 3: Data Integration',
      dates: 'Sep 28 – Oct 18, 2026',
      duration: '3 Weeks',
      status: 'upcoming',
      progress: 0,
      goals: [
        'Develop unit normalization (°F->°C, inch->mm) & taxonomy classification',
        'Implement Neo4j / Neptune Knowledge Graph schema & triple exporter',
        'Build Validation & Conflict Detection Engine with Drools rules',
        'Implement ECE calibrated confidence scoring & workflow router'
      ]
    },
    {
      number: 4,
      name: 'Sprint 4: Finalization & Launch',
      dates: 'Oct 19 – Nov 08, 2026',
      duration: '3 Weeks',
      status: 'upcoming',
      progress: 0,
      goals: [
        'Develop Human-in-the-Loop (HITL) Review Studio workspace',
        'Build Product Publishing REST APIs (PIM / ERP / Search Index)',
        'Deploy end-to-end pipeline in Kubernetes staging environment',
        'Perform performance load testing & human review UAT'
      ]
    }
  ];

  const currentSprintObj = sprints.find(s => s.number === activeSprint) || sprints[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <span>8–12-Week MVP Delivery Roadmap & Gantt Chart</span>
          </h2>
          <p className="text-xs text-slate-400">
            Agile 4-Sprint release schedule covering requirements, ingestion, Knowledge Graph, HITL studio, and deployment
          </p>
        </div>
      </div>

      {/* Gantt Timeline View */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono">Agile Sprint Timeline (Aug – Nov 2026)</span>
          <span className="text-xs text-slate-400 font-mono">Total Budget: 12 Weeks (4 Sprints)</span>
        </div>

        {/* Sprint Timeline Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sprints.map(s => {
            const isSelected = activeSprint === s.number;
            return (
              <div
                key={s.number}
                onClick={() => setActiveSprint(s.number)}
                className={`p-4 rounded-xl border cursor-pointer transition-all space-y-3 ${
                  isSelected
                    ? 'bg-blue-600/20 border-blue-500 ring-2 ring-blue-500/40'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    SPRINT {s.number}
                  </span>
                  <span className={`text-[10px] font-mono font-bold capitalize ${
                    s.status === 'completed' ? 'text-emerald-400' : s.status === 'in_progress' ? 'text-amber-400' : 'text-slate-500'
                  }`}>
                    {s.status.replace('_', ' ')}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-white">{s.name.split(': ')[1]}</h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">{s.dates}</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Progress</span>
                    <span>{s.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full transition-all"
                      style={{ width: `${s.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Sprint Goals Inspector */}
        <div className="glass-panel p-5 rounded-xl border border-blue-500/30 bg-blue-950/20 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-blue-400 font-bold">Detailed Milestone Inspector</span>
              <h3 className="text-lg font-extrabold text-white">{currentSprintObj.name}</h3>
            </div>
            <span className="text-xs text-slate-300 font-mono">{currentSprintObj.dates} ({currentSprintObj.duration})</span>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300">Deliverables & Outputs:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {currentSprintObj.goals.map((g, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{g}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
