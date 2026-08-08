import React, { useState } from 'react';
import type { EnrichedProduct } from '../../types';
import { 
  Search, 
  Filter, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  Tag
} from 'lucide-react';

interface ProductCatalogViewProps {
  products: EnrichedProduct[];
  onOpenCopilotWithQuery?: (query: string) => void;
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({
  products,
  onOpenCopilotWithQuery
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedProductModal, setSelectedProductModal] = useState<EnrichedProduct | null>(null);

  const brands = ['ALL', ...Array.from(new Set(products.map(p => p.brand)))];
  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.part_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.short_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.canonical_sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBrand = selectedBrand === 'ALL' || p.brand === selectedBrand;
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;

    return matchesSearch && matchesBrand && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" />
            <span>Enriched Product Catalog & Search UI</span>
          </h2>
          <p className="text-xs text-slate-400">
            Consumer-facing product catalog powered by Knowledge Graph and RAG vector index
          </p>
        </div>
      </div>

      {/* Search & Faceted Filter Controls */}
      <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-blue-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search products by part number, brand, keywords, or SKU (e.g. AC1234, Siemens, Motor)..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-mono shadow-inner"
          />
        </div>

        {/* Facet Dropdowns */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-300">Filter Brand:</span>
            <select
              value={selectedBrand}
              onChange={e => setSelectedBrand(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            >
              {brands.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">Category:</span>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-blue-500"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="ml-auto text-slate-400">
            Showing <strong className="text-white font-mono">{filteredProducts.length}</strong> of {products.length} products
          </div>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => (
          <div
            key={product.id}
            onClick={() => setSelectedProductModal(product)}
            className="glass-panel rounded-2xl border border-slate-800 hover:border-blue-500/50 p-5 space-y-4 cursor-pointer transition-all hover:shadow-xl hover:shadow-blue-500/5 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              {/* Top Tags */}
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {product.brand}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 ${
                  product.status === 'published' || product.status === 'auto_approved'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-amber-500/10 text-amber-400'
                }`}>
                  <ShieldCheck className="w-3 h-3" />
                  {(product.confidence_score * 100).toFixed(0)}% Conf
                </span>
              </div>

              {/* Part Number & Title */}
              <div>
                <h3 className="font-extrabold text-base text-white group-hover:text-blue-400 transition-colors">
                  {product.part_number}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                  {product.short_description}
                </p>
              </div>

              {/* Key Specs Preview Chips */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Key Specifications:</span>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  {Object.values(product.attributes).slice(2, 6).map(attr => (
                    <div key={attr.key} className="p-1.5 rounded bg-slate-900/80 border border-slate-800/60 truncate">
                      <span className="text-slate-500 block text-[9px]">{attr.label}</span>
                      <span className="text-cyan-300 font-semibold">{attr.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[11px] font-mono text-slate-500">{product.canonical_sku}</span>
              <span className="text-blue-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold text-[11px]">
                <span>View Specs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Product Detail Modal */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-3xl rounded-2xl border border-blue-500/30 p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  {selectedProductModal.brand}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">{selectedProductModal.part_number}</h2>
                <p className="text-xs text-slate-300 mt-1">{selectedProductModal.short_description}</p>
              </div>
              <button
                onClick={() => setSelectedProductModal(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Close (ESC)
              </button>
            </div>

            {/* Full Specifications Table */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-400" />
                <span>Enriched Technical Specifications</span>
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs font-mono">
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {Object.values(selectedProductModal.attributes).map(attr => (
                      <tr key={attr.key} className="hover:bg-slate-900/50">
                        <td className="p-3 font-semibold text-slate-400 bg-slate-900/50 w-1/3">{attr.label}</td>
                        <td className="p-3 font-bold text-cyan-300">{attr.value}</td>
                        <td className="p-3 text-[11px] text-slate-500">{attr.source_doc_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AI Copilot Query Action */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-cyan-300 shrink-0 animate-pulse" />
                <div>
                  <h4 className="text-xs font-semibold text-white">Ask AI Copilot about this product</h4>
                  <p className="text-[11px] text-slate-300">Query specifications, compatibility, and datasheet citations</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const query = `What is the max torque and voltage of ${selectedProductModal.part_number}?`;
                  if (onOpenCopilotWithQuery) onOpenCopilotWithQuery(query);
                  setSelectedProductModal(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs whitespace-nowrap"
              >
                Ask Copilot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
