import React, { useState, useRef, useEffect } from 'react';
import { AskAIMessage, StockQuote } from '../types/stock';
import { Sparkles, Send, Bot, User, X, Loader2 } from 'lucide-react';

interface AskAIAnalystModalProps {
  isOpen: boolean;
  onClose: () => void;
  stock: StockQuote;
}

export const AskAIAnalystModal: React.FC<AskAIAnalystModalProps> = ({
  isOpen,
  onClose,
  stock
}) => {
  const [messages, setMessages] = useState<AskAIMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! I am your AI Financial Analyst assistant. How can I help you analyze ${stock.name} (${stock.symbol}) today? Ask me about earnings outlook, valuation ratios, technical levels, or risk factors.`,
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  if (!isOpen) return null;

  const quickPrompts = [
    `What are the key growth drivers for ${stock.symbol}?`,
    `Is ${stock.symbol} overvalued based on current P/E ratio (${stock.peRatio})?`,
    `Explain the significance of RSI ${stock.rsi} for ${stock.symbol}.`,
    `What downside risks should a investor watch for?`
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isSending) return;

    const userMsg: AskAIMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/stock/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: stock.symbol,
          question: text,
          chatHistory: messages.map((m) => ({ sender: m.sender, text: m.text }))
        })
      });

      const data = await response.json();
      const aiMsg: AskAIMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `An error occurred while contacting the AI analyst. Please try again.`,
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111827] border border-[#1F2937] rounded-sm w-full max-w-2xl shadow-2xl p-5 relative my-8 h-[600px] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1F2937] pb-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-emerald-500 flex items-center justify-center text-black font-bold">
              <Sparkles className="w-5 h-5 fill-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white uppercase tracking-tight font-sans">Ask AI Analyst</h3>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-sm uppercase">
                  {stock.symbol} CONTEXT
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5">Conversational intelligence for {stock.name}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-sm hover:bg-[#1F2937] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 text-xs">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] p-3 rounded-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white font-medium'
                    : 'bg-[#0F1115] border border-[#1F2937] text-slate-200'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <span className={`text-[9px] block mt-1 font-mono uppercase ${msg.sender === 'user' ? 'text-emerald-200' : 'text-slate-500'}`}>
                  {msg.timestamp}
                </span>
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-sm bg-[#1F2937] flex items-center justify-center shrink-0 text-slate-300 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isSending && (
            <div className="flex gap-3 justify-start">
              <div className="w-7 h-7 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#0F1115] border border-[#1F2937] p-3 rounded-sm text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> AI Analyst is thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="pt-2 border-t border-[#1F2937] overflow-x-auto no-scrollbar flex items-center gap-1.5 py-1">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(qp)}
              disabled={isSending}
              className="px-2.5 py-1 bg-[#0F1115] hover:bg-[#1F2937] text-slate-300 border border-[#1F2937] hover:border-slate-700 rounded-sm text-[10px] uppercase tracking-wider font-mono whitespace-nowrap transition-colors shrink-0"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="mt-2 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask a question about ${stock.symbol}...`}
            className="flex-1 bg-[#0F1115] border border-[#1F2937] rounded-sm px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-sm transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
