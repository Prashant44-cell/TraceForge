import React, { useState } from 'react';
import { ApiService } from '../../services/apiService';
import { 
  Sparkles, 
  Send, 
  X, 
  FileText, 
  Bot, 
  User, 
  Loader2 
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  sources?: string[];
  confidence?: number;
}

interface AiProductCopilotProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const AiProductCopilot: React.FC<AiProductCopilotProps> = ({
  isOpen,
  onClose,
  initialQuery
}) => {
  const [query, setQuery] = useState<string>(initialQuery || '');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'bot',
      text: 'Hello! I am your AI Product Intelligence Assistant. Ask me anything about canonical product specifications, RAG document citations, or vector-matched SKUs.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const q = textToSend || query;
    if (!q.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsTyping(true);

    try {
      const res = await ApiService.postAsk(q);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: res.data.answer,
        sources: res.data.source_references,
        confidence: res.data.confidence,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const sampleQuestions = [
    "What is the max torque of AC1234?",
    "What are the specs for Siemens S7-1200 PLC?",
    "Why is net weight flagged as a conflict for AC1234?"
  ];

  return (
    <div role="dialog" aria-label="Demo Product Copilot" className="fixed inset-x-4 bottom-4 z-50 flex h-[min(580px,calc(100dvh-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[420px]">
      {/* Drawer Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-cyan-300 flex items-center justify-center border border-blue-500/30">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
              <span>AI Product Copilot</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300">RAG Grounded</span>
            </h3>
            <p className="text-[10px] text-slate-300">Grounding via Knowledge Graph & Vector DB</p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close Product Copilot"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-3 py-2 bg-slate-900/80 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
        <span className="text-slate-500 shrink-0">Try:</span>
        {sampleQuestions.map((sq, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(sq)}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-blue-600/30 text-slate-300 hover:text-blue-300 whitespace-nowrap transition-all border border-slate-700/50"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs" aria-live="polite">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-blue-600/20 text-cyan-300 border border-blue-500/30'
            }`}>
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div className={`space-y-1.5 max-w-[80%] ${
              msg.sender === 'user' ? 'text-right' : 'text-left'
            }`}>
              <div className={`p-3 rounded-2xl ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-tr-none'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}>
                <p className="leading-relaxed">{msg.text}</p>

                {/* Sources & Confidence Tags for Bot */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[10px] space-y-1 text-slate-400">
                    <div className="flex items-center gap-1 font-mono text-cyan-400">
                      <FileText className="w-3 h-3" />
                      <span>RAG Grounding Sources:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {msg.sources.map((src, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-slate-950 font-mono text-slate-300 border border-slate-800">
                          {src}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="text-[9px] text-slate-500 font-mono px-1">
                {msg.timestamp} {msg.confidence && `• ${(msg.confidence * 100).toFixed(0)}% confidence`}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-400 text-xs font-mono py-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
            <span>Searching vector DB & synthesizing answer...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Ask AI Copilot about any product spec..."
          aria-label="Ask Product Copilot"
          className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500 font-mono"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!query.trim() || isTyping}
          className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 transition-all shadow-md shadow-blue-600/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
