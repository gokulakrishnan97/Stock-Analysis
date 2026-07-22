import React from 'react';
import { NewsItem } from '../types/stock';
import { Newspaper, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MarketNewsFeedProps {
  news: NewsItem[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

export const MarketNewsFeed: React.FC<MarketNewsFeedProps> = ({
  news,
  selectedSymbol,
  onSelectSymbol
}) => {
  const getSentimentBadge = (sentiment: 'bullish' | 'neutral' | 'bearish') => {
    switch (sentiment) {
      case 'bullish':
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-sm flex items-center gap-1 uppercase tracking-wider font-mono">
            <TrendingUp className="w-3 h-3" /> Bullish
          </span>
        );
      case 'bearish':
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-sm flex items-center gap-1 uppercase tracking-wider font-mono">
            <TrendingDown className="w-3 h-3" /> Bearish
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1F2937] text-slate-300 border border-[#374151] rounded-sm flex items-center gap-1 uppercase tracking-wider font-mono">
            <Minus className="w-3 h-3" /> Neutral
          </span>
        );
    }
  };

  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-sm p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <div className="flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white uppercase tracking-tight">Market News & Sentiment</h3>
        </div>
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">{news.length} Breaking Headlines</span>
      </div>

      <div className="space-y-3">
        {news.map((item) => (
          <div
            key={item.id}
            className="bg-[#0F1115] border border-[#1F2937] rounded-sm p-4 hover:border-emerald-500/40 transition-colors space-y-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {getSentimentBadge(item.sentiment)}
                <span className="text-[10px] font-bold font-mono text-cyan-400 bg-[#1F2937] px-2 py-0.5 rounded-sm border border-[#374151]">
                  Impact: {item.impactScore}/10
                </span>
                <span className="text-xs text-slate-500 font-mono uppercase">{item.source} • {item.timeAgo}</span>
              </div>

              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="text-slate-500 hover:text-white p-1"
                title="Read full article"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <h4 className="text-xs sm:text-sm font-bold text-slate-100 hover:text-emerald-400 transition-colors cursor-pointer">
              {item.title}
            </h4>

            <p className="text-xs text-slate-400 leading-relaxed">{item.summary}</p>

            {/* Related Ticker Tags */}
            <div className="flex items-center gap-1.5 pt-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Related:</span>
              {item.relatedSymbols.map((sym) => (
                <button
                  key={sym}
                  onClick={() => onSelectSymbol(sym)}
                  className={`px-2 py-0.5 rounded-sm font-mono text-[10px] font-bold border transition-colors uppercase ${
                    sym === selectedSymbol
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-[#111827] text-slate-300 border-[#1F2937] hover:bg-[#1F2937]'
                  }`}
                >
                  ${sym}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
