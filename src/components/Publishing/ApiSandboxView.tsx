import React, { useState } from 'react';
import type { ApiCallResponse } from '../../services/apiService';
import { ApiService } from '../../services/apiService';
import { 
  Terminal, 
  Copy, 
  Check, 
  Code2, 
  Send, 
  Clock 
} from 'lucide-react';

export const ApiSandboxView: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>('products');
  const [requestPayload, setRequestPayload] = useState<string>(
    JSON.stringify({
      brand: "AcmeCo",
      part_number: "AC1234",
      short_description: "12V DC Motor 15000 RPM",
      existing_sku: null
    }, null, 2)
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [responseState, setResponseState] = useState<ApiCallResponse<any> | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const endpoints = [
    { id: 'products', name: 'POST /api/v1/products', desc: 'Start product ingestion job' },
    { id: 'documents', name: 'POST /api/v1/documents', desc: 'Submit datasheet PDF to OCR' },
    { id: 'extract', name: 'POST /api/v1/extract', desc: 'LLM attribute extraction' },
    { id: 'ask', name: 'POST /api/v1/ask', desc: 'RAG AI Copilot question answering' },
    { id: 'validate', name: 'POST /api/v1/validate', desc: 'Multi-source rule validation' },
    { id: 'publish', name: 'POST /api/v1/publish', desc: 'Push final profile to PIM/ERP' },
  ];

  const handleSelectEndpoint = (epId: string) => {
    setActiveEndpoint(epId);
    setResponseState(null);

    switch (epId) {
      case 'products':
        setRequestPayload(JSON.stringify({
          brand: "AcmeCo",
          part_number: "AC1234",
          short_description: "12V DC Motor 15000 RPM",
          existing_sku: null
        }, null, 2));
        break;
      case 'documents':
        setRequestPayload(JSON.stringify({
          job_id: "job-7890",
          source_url: "https://vendor.com/datasheet/AC1234.pdf"
        }, null, 2));
        break;
      case 'extract':
        setRequestPayload(JSON.stringify({
          doc_id: "doc-456",
          schema: ["brand", "model", "voltage", "max_rpm", "weight"]
        }, null, 2));
        break;
      case 'ask':
        setRequestPayload(JSON.stringify({
          question: "What is the max torque of model AC1234?",
          use_context: true
        }, null, 2));
        break;
      case 'validate':
        setRequestPayload(JSON.stringify({
          product_id: "job-7890",
          values: {
            weight: ["1.2 kg (manual)", "1.25 kg (datasheet)"],
            voltage: ["12 V", "12.0V"]
          }
        }, null, 2));
        break;
      case 'publish':
        setRequestPayload(JSON.stringify({
          product_id: "job-7890",
          status: "approved",
          final_profile: {
            brand: "AcmeCo",
            model: "AC1234",
            voltage: "12 V",
            max_rpm: "15000",
            weight: "1.25 kg"
          }
        }, null, 2));
        break;
    }
  };

  const handleExecuteCall = async () => {
    setIsLoading(true);
    setResponseState(null);

    try {
      const parsed = JSON.parse(requestPayload);
      let res: ApiCallResponse<any>;

      switch (activeEndpoint) {
        case 'products':
          res = await ApiService.postProduct(parsed);
          break;
        case 'documents':
          res = await ApiService.postDocument(parsed.job_id, parsed.source_url);
          break;
        case 'extract':
          res = await ApiService.postExtract(parsed.doc_id, parsed.schema);
          break;
        case 'ask':
          res = await ApiService.postAsk(parsed.question);
          break;
        case 'validate':
          res = await ApiService.postValidate(parsed.product_id, parsed.values);
          break;
        case 'publish':
          res = await ApiService.postPublish(parsed.product_id, parsed.final_profile);
          break;
        default:
          res = await ApiService.postProduct(parsed);
      }

      setResponseState(res);
    } catch (e: any) {
      setResponseState({
        statusCode: 400,
        data: { error: "Invalid JSON Payload", message: e.message },
        executionTimeMs: 12,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedEndpointObj = endpoints.find(e => e.id === activeEndpoint);

  const curlSnippet = `curl -X POST "https://api.productiq.ai/api/v1/${activeEndpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer prod_iq_test_token" \\
  -d '${requestPayload.replace(/\n/g, '')}'`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-400" />
            <span>Product Profile Publishing REST APIs</span>
          </h2>
          <p className="text-xs text-slate-400">
            Interactive OpenAPI REST Sandbox matching the Section 8 API Specification Contracts
          </p>
        </div>
      </div>

      {/* Endpoint Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {endpoints.map(ep => (
          <button
            key={ep.id}
            onClick={() => handleSelectEndpoint(ep.id)}
            className={`px-3 py-2 rounded-xl text-xs font-mono font-semibold transition-all whitespace-nowrap ${
              activeEndpoint === ep.id
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
            }`}
          >
            {ep.name}
          </button>
        ))}
      </div>

      {/* Main Request / Response Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Request Payload Editor & cURL Generator */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white font-mono flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-400" />
                Request JSON Payload
              </span>
              <span className="text-[10px] text-slate-400">{selectedEndpointObj?.desc}</span>
            </div>

            <textarea
              rows={12}
              value={requestPayload}
              onChange={e => setRequestPayload(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs focus:outline-none focus:border-amber-500 shadow-inner"
            />

            <button
              onClick={handleExecuteCall}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>{isLoading ? 'Executing Request...' : 'Send API Request'}</span>
            </button>
          </div>

          {/* cURL Snippet */}
          <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">cURL Command Snippet</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(curlSnippet);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="text-amber-400 hover:underline flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy cURL'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
              {curlSnippet}
            </pre>
          </div>
        </div>

        {/* Right: Response Inspector */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3 h-full flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-semibold text-white font-mono flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Response Inspector
              </span>
              {responseState && (
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    responseState.statusCode < 300 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    HTTP {responseState.statusCode}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {responseState.executionTimeMs}ms
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 bg-slate-950 rounded-lg p-4 font-mono text-xs text-emerald-400 overflow-y-auto border border-slate-800 min-h-[300px]">
              {isLoading ? (
                <div className="h-full flex items-center justify-center text-slate-500 animate-pulse">
                  Executing call...
                </div>
              ) : responseState ? (
                <pre className="whitespace-pre-wrap">{JSON.stringify(responseState.data, null, 2)}</pre>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-600 text-center text-[11px] italic">
                  Click 'Send API Request' to view JSON response payload.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
