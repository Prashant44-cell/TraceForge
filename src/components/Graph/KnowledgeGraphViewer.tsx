import React, { useState, useEffect, useRef } from 'react';
import type { KnowledgeGraph, KGNode } from '../../types';
import { 
  Network, 
  Search, 
  Filter, 
  Download 
} from 'lucide-react';

interface KnowledgeGraphViewerProps {
  graph: KnowledgeGraph;
}

export const KnowledgeGraphViewer: React.FC<KnowledgeGraphViewerProps> = ({ graph }) => {
  const [selectedNodeType, setSelectedNodeType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedNode, setSelectedNode] = useState<KGNode | null>(graph.nodes[0] || null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Position nodes radially or in a force layout simulation
  const processedNodes = useRef<(KGNode & { x: number; y: number; vx: number; vy: number })[]>([]);

  useEffect(() => {
    const width = 800;
    const height = 500;
    const center = { x: width / 2, y: height / 2 };

    processedNodes.current = graph.nodes.map((n, idx) => {
      const angle = (idx / graph.nodes.length) * 2 * Math.PI;
      const radius = n.type === 'Product' ? 90 : n.type === 'Brand' ? 180 : 210;
      return {
        ...n,
        x: center.x + radius * Math.cos(angle) + (Math.random() - 0.5) * 20,
        y: center.y + radius * Math.sin(angle) + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0
      };
    });
  }, [graph]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Edges
      graph.edges.forEach(edge => {
        const sourceNode = processedNodes.current.find(n => n.id === edge.source);
        const targetNode = processedNodes.current.find(n => n.id === edge.target);

        if (sourceNode && targetNode) {
          ctx.beginPath();
          ctx.moveTo(sourceNode.x, sourceNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Draw relation text along edge center
          const midX = (sourceNode.x + targetNode.x) / 2;
          const midY = (sourceNode.y + targetNode.y) / 2;
          ctx.font = '9px Inter';
          ctx.fillStyle = '#64748b';
          ctx.fillText(edge.relation, midX, midY);
        }
      });

      // Draw Nodes
      processedNodes.current.forEach(node => {
        const isMatchFilter = selectedNodeType === 'ALL' || node.type === selectedNodeType;
        const isMatchSearch = !searchQuery || node.label.toLowerCase().includes(searchQuery.toLowerCase());
        const isSelected = selectedNode?.id === node.id;

        if (!isMatchFilter || !isMatchSearch) {
          ctx.globalAlpha = 0.2;
        } else {
          ctx.globalAlpha = 1.0;
        }

        ctx.beginPath();
        const r = isSelected ? 18 : 14;
        ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
        ctx.fillStyle = node.color || '#3b82f6';
        ctx.fill();

        if (isSelected) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          // Draw glowing ring
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 6, 0, 2 * Math.PI);
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw Label
        ctx.font = isSelected ? 'bold 11px Inter' : '10px Inter';
        ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
        ctx.fillText(node.label, node.x + r + 6, node.y + 4);
      });

      ctx.globalAlpha = 1.0;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [graph, selectedNodeType, searchQuery, selectedNode]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const clicked = processedNodes.current.find(n => {
      const dist = Math.hypot(n.x - clickX, n.y - clickY);
      return dist <= 20;
    });

    if (clicked) {
      setSelectedNode(clicked);
    }
  };

  const nodeTypes = ['ALL', 'Product', 'Brand', 'Category', 'Specification', 'Document'];

  const nodeEdges = selectedNode 
    ? graph.edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-emerald-400" />
            <span>Product Knowledge Graph Explorer</span>
          </h2>
          <p className="text-xs text-slate-400">
            Interactive node-link graph modeling canonical products, brands, attributes, and relationships
          </p>
        </div>

        {/* Export RDF Triples Button */}
        <button
          onClick={() => {
            const rdfText = graph.edges.map(e => `<${e.source}> <${e.relation}> <${e.target}> .`).join('\n');
            const blob = new Blob([rdfText], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'product_knowledge_graph_triples.nt';
            a.click();
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all shadow-md shadow-emerald-600/20"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export N-Triples RDF</span>
        </button>
      </div>

      {/* Control Bar: Filters & Search */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Type Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Type:
          </span>
          {nodeTypes.map(t => (
            <button
              key={t}
              onClick={() => setSelectedNodeType(t)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                selectedNodeType === t
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Search Query */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search nodes or attributes..."
            className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500 w-64"
          />
        </div>
      </div>

      {/* Main Canvas & Detail Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canvas Graph Renderer */}
        <div className="lg:col-span-8 glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
            <span>Canvas Viewport (Interactive - Click Node to Inspect)</span>
            <span className="font-mono">{graph.nodes.length} Nodes | {graph.edges.length} Edges</span>
          </div>

          <div className="relative w-full h-[500px] bg-slate-950 rounded-xl overflow-hidden border border-slate-900">
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              onClick={handleCanvasClick}
              className="w-full h-full cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Node Detail Inspector */}
        <div className="lg:col-span-4 space-y-4">
          {selectedNode ? (
            <div className="glass-panel p-5 rounded-xl border border-emerald-500/30 bg-emerald-950/10 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                    {selectedNode.type} Node
                  </span>
                  <h3 className="font-bold text-base text-white mt-1">{selectedNode.label}</h3>
                </div>
              </div>

              {/* Node Properties */}
              <div className="space-y-2 border-t border-slate-800 pt-3 text-xs">
                <span className="font-semibold text-slate-300">Node Attributes / Properties:</span>
                <div className="space-y-1 bg-slate-900/80 p-3 rounded-lg border border-slate-800 font-mono text-[11px]">
                  {Object.entries(selectedNode.properties).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-slate-300">
                      <span className="text-slate-500">{k}:</span>
                      <span className="text-emerald-300 font-bold">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Relationships */}
              <div className="space-y-2 border-t border-slate-800 pt-3 text-xs">
                <span className="font-semibold text-slate-300">Connected Graph Relationships ({nodeEdges.length}):</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {nodeEdges.map(edge => (
                    <div key={edge.id} className="p-2 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono flex items-center justify-between text-slate-300">
                      <span className="text-cyan-400">{edge.source === selectedNode.id ? 'Self' : edge.source}</span>
                      <span className="text-slate-500 font-sans italic text-[10px]">--[{edge.relation}]--&gt;</span>
                      <span className="text-emerald-400">{edge.target === selectedNode.id ? 'Self' : edge.target}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-xl border border-slate-800 text-center text-slate-400 text-xs">
              Select any node on the graph canvas to inspect RDF properties and connected edges.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
