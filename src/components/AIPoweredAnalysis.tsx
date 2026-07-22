import React from 'react';
import { AIStockAnalysis, StockQuote, RiskProfile } from '../types/stock';
import { Sparkles, CheckCircle2, AlertTriangle, Target, Compass, ExternalLink, RefreshCw, ShieldAlert, Award } from 'lucide-react';

interface AIPoweredAnalysisProps {
  stock: StockQuote;
  analysis: AIStockAnalysis | null;
  isLoading: boolean;
  onRefreshAnalysis: () => void;
  riskProfile: RiskProfile;
}

export const AIPoweredAnalysis: React.FC<AIPoweredAnalysisProps> = ({
  stock,
  analysis,
  isLoading,
  onRefreshAnalysis,
  riskProfile
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl text-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin mx-auto"></div>
        <div>
          <h3 className="text-lg font-bold text-white flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            Analyzing {stock.symbol} with Gemini AI & Real-Time Search...
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Evaluating financial statements, Wall Street targets, current news sentiment, and matching with your {riskProfile.level} risk profile.
          </p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
        <p className="text-sm text-slate-400 mb-3">No AI report available yet for {stock.symbol}.</p>
        <button
          onClick={onRefreshAnalysis}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all"
        >
          Generate Grounded AI Report
        </button>
      </div>
    );
  }

  // Determine Valuation Rating Badge Styles
  const ratingStyles = {
    'Strong Buy': 'bg-emerald-500 text-slate-950 border-emerald-400',
    'Buy': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50',
    'Hold': 'bg-amber-500/20 text-amber-400 border-amber-500/50',
    'Underperform': 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    'Sell': 'bg-rose-500/20 text-rose-400 border-rose-500/50'
  }[analysis.valuationRating] || 'bg-slate-800 text-slate-200 border-slate-700';

  const upside = analysis.targetPrice ? ((analysis.targetPrice - stock.price) / stock.price) * 100 : analysis.upsidePotentialPct;
  const isUpsidePositive = upside >= 0;

  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-sm p-5 sm:p-6 shadow-2xl space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-emerald-500 flex items-center justify-center text-black font-bold">
            <Sparkles className="w-5 h-5 fill-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white font-sans uppercase tracking-tight">Gemini Grounded Intelligence</h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#1F2937] text-emerald-400 border border-[#374151] rounded-sm uppercase tracking-wider">
                LIVE SEARCH
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5">Institutional-Grade Analysis tailored for {riskProfile.level} Profile</p>
          </div>
        </div>

        <button
          onClick={onRefreshAnalysis}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#1F2937] hover:bg-[#374151] text-slate-200 border border-[#374151] rounded-sm text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          RE-ANALYZE
        </button>
      </div>

      {/* Valuation Rating & Target Price Highlight Box */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Rating & Target */}
        <div className="md:col-span-5 bg-[#0F1115] border border-[#1F2937] rounded-sm p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">
              Consensus Valuation Rating
            </span>
            <div className="flex items-center gap-3 mt-1">
              <span className={`px-3 py-1 text-xs font-bold font-mono rounded-sm border uppercase tracking-wider ${ratingStyles}`}>
                {analysis.valuationRating}
              </span>
              <span className="text-xs text-slate-400">Risk: <strong className="text-white font-mono">{analysis.riskLevel}</strong></span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1F2937]">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-400">AI Target Price (12 Mo):</span>
              <span className="text-xl font-bold font-mono text-white">${analysis.targetPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xs mt-1">
              <span className="text-slate-400">Current: ${stock.price.toFixed(2)}</span>
              <span className={`font-mono font-bold ${isUpsidePositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isUpsidePositive ? '+' : ''}{upside.toFixed(1)}% Implied Upside
              </span>
            </div>
          </div>
        </div>

        {/* Fundamental Scores Bar */}
        <div className="md:col-span-7 bg-[#0F1115] border border-[#1F2937] rounded-sm p-4 space-y-3">
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
            Fundamental Health Scores (1 - 100)
          </span>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-[11px]">Financial Health</span>
                <span className="font-mono font-bold text-emerald-400">{analysis.financialHealthScore}</span>
              </div>
              <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: `${analysis.financialHealthScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-[11px]">Growth Momentum</span>
                <span className="font-mono font-bold text-cyan-400">{analysis.growthScore}</span>
              </div>
              <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden">
                <div className="bg-cyan-400 h-full" style={{ width: `${analysis.growthScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-[11px]">Valuation</span>
                <span className="font-mono font-bold text-amber-400">{analysis.valuationScore}</span>
              </div>
              <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden">
                <div className="bg-amber-400 h-full" style={{ width: `${analysis.valuationScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-[11px]">Competitive Moat</span>
                <span className="font-mono font-bold text-indigo-400">{analysis.moatScore}</span>
              </div>
              <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden">
                <div className="bg-indigo-400 h-full" style={{ width: `${analysis.moatScore}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="bg-[#0F1115] p-4 rounded-sm border border-[#1F2937] text-xs text-slate-300 leading-relaxed">
        <strong className="text-white block mb-1 uppercase text-[10px] tracking-widest text-emerald-400 font-bold">Executive AI Thesis:</strong>
        {analysis.summary}
      </div>

      {/* Bull Case vs Bear Case Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bull Case */}
        <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-sm p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-[10px] uppercase tracking-widest">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Bull Thesis & Catalysts
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {analysis.bullCase.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bear Case */}
        <div className="bg-rose-950/10 border border-rose-500/20 rounded-sm p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-[10px] uppercase tracking-widest">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            Bear Risks & Pitfalls
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {analysis.bearCase.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Key Catalysts & Grounding Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#1F2937] text-xs">
        {/* Catalysts */}
        <div>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-teal-400" /> Near-Term Catalysts
          </span>
          <div className="space-y-1.5">
            {analysis.keyCatalysts.map((cat, i) => (
              <div key={i} className="bg-[#0F1115] p-2.5 rounded-sm border border-[#1F2937] text-slate-300 font-mono text-xs">
                {cat}
              </div>
            ))}
          </div>
        </div>

        {/* Grounding Sources */}
        <div>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2 flex items-center gap-1.5">
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" /> Search Grounding Citations
          </span>
          <div className="space-y-1.5">
            {analysis.groundingSources && analysis.groundingSources.length > 0 ? (
              analysis.groundingSources.map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#0F1115] p-2.5 rounded-sm border border-[#1F2937] text-cyan-400 hover:text-cyan-300 hover:border-cyan-500/40 block truncate transition-colors font-mono text-[11px]"
                >
                  {src.title}
                </a>
              ))
            ) : (
              <div className="bg-[#0F1115] p-2.5 rounded-sm border border-[#1F2937] text-slate-400">
                Wall Street Analyst Consensuses & SEC Filings
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
