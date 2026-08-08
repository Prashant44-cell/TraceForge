import React, { useState } from 'react';
import type { SupplierFeed } from '../../types';
import { MOCK_SUPPLIER_FEEDS, MOCK_AUDIT_LOGS } from '../../data/mockCatalog';
import { 
  Radio, 
  RefreshCw, 
  Rss, 
  Bell
} from 'lucide-react';

export const ContinuousMonitoringView: React.FC = () => {
  const [feeds, setFeeds] = useState<SupplierFeed[]>(MOCK_SUPPLIER_FEEDS);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const handleSyncAllFeeds = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setFeeds(prev => prev.map(f => ({
        ...f,
        last_checked: new Date().toISOString(),
        status: 'active',
        new_docs_count: f.new_docs_count + Math.floor(Math.random() * 2)
      })));
      setIsSyncing(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-rose-400 animate-pulse" />
            <span>Continuous Supplier Monitoring & Smart Updating</span>
          </h2>
          <p className="text-xs text-slate-400">
            Monitors manufacturer webhooks, RSS feeds, and spec updates to trigger automated differential re-enrichment
          </p>
        </div>

        <button
          onClick={handleSyncAllFeeds}
          disabled={isSyncing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all border border-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-rose-400' : ''}`} />
          <span>{isSyncing ? 'Poll Feeds...' : 'Poll All Feeds Now'}</span>
        </button>
      </div>

      {/* Feeds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {feeds.map(feed => (
          <div key={feed.id} className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Rss className="w-4 h-4 text-rose-400" />
                <h3 className="font-semibold text-sm text-white">{feed.supplier_name}</h3>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                feed.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {feed.status.toUpperCase()}
              </span>
            </div>

            <div className="text-xs text-slate-400 font-mono space-y-1">
              <div>Type: <strong className="text-slate-200">{feed.feed_type}</strong></div>
              <div>Endpoint: <span className="text-blue-400 truncate block">{feed.url}</span></div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold font-mono">{feed.new_docs_count} new docs</span>
                <span className="text-slate-500">• {feed.affected_products_count} affected SKUs</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {feed.last_checked.substring(11, 19)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Audit Log Table */}
      <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
        <h3 className="font-bold text-sm text-white flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          <span>Real-time Change Detection & Audit Events</span>
        </h3>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase">
              <tr>
                <th className="p-2.5">Timestamp</th>
                <th className="p-2.5">Action Event</th>
                <th className="p-2.5">Target Entity</th>
                <th className="p-2.5">Actor / Component</th>
                <th className="p-2.5">Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {MOCK_AUDIT_LOGS.map(log => (
                <tr key={log.id} className="hover:bg-slate-900/50">
                  <td className="p-2.5 text-slate-500">{log.timestamp.substring(11, 19)}</td>
                  <td className="p-2.5 font-bold text-amber-300">{log.action}</td>
                  <td className="p-2.5 text-cyan-300">{log.entity_id}</td>
                  <td className="p-2.5 text-indigo-300">{log.actor}</td>
                  <td className="p-2.5 text-slate-300">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
