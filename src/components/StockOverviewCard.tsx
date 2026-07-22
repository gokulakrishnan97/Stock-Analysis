import React from 'react';
import { StockQuote } from '../types/stock';
import { TrendingUp, TrendingDown, Bookmark, BookmarkCheck, BarChart3, Activity, Zap, DollarSign } from 'lucide-react';

interface StockOverviewCardProps {
  stock: StockQuote;
  isInWatchlist: boolean;
  onToggleWatchlist: (symbol: string) => void;
  onOpenTradeModal: (symbol: string) => void;
}

export const StockOverviewCard: React.FC<StockOverviewCardProps> = ({
  stock,
  isInWatchlist,
  onToggleWatchlist,
  onOpenTradeModal
}) => {
  const isPositive = stock.change >= 0;

  // Calculate 52-Week Range position percentage
  const rangeSpan = stock.fiftyTwoWeekHigh - stock.fiftyTwoWeekLow || 1;
  const currentPosPct = Math.min(100, Math.max(0, ((stock.price - stock.fiftyTwoWeekLow) / rangeSpan) * 100));

  // Determine RSI status label & color
  let rsiStatus = 'Neutral';
  let rsiColor = 'text-slate-300 bg-slate-800 border-slate-700';
  if (stock.rsi > 70) {
    rsiStatus = 'Overbought (>70)';
    rsiColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  } else if (stock.rsi < 30) {
    rsiStatus = 'Oversold (<30)';
    rsiColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  }

  // Format Large Dollar Amounts (Market Cap)
  const formatMarketCap = (cap: number) => {
    if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)} Trillion`;
    if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)} Billion`;
    if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)} Million`;
    return `$${cap.toLocaleString()}`;
  };

  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-sm p-6 shadow-2xl relative overflow-hidden">
      {/* Header Info Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl font-extrabold text-white font-mono tracking-tight">{stock.symbol}</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-[#1F2937] text-emerald-400 border border-[#374151] rounded-sm uppercase tracking-wider">
              {stock.sector}
            </span>
            <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0F1115] text-slate-400 border border-[#1F2937] rounded-sm uppercase tracking-wider truncate">
              {stock.industry}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">{stock.name}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggleWatchlist(stock.symbol)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors ${
              isInWatchlist
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-[#1F2937] text-slate-300 border-[#374151] hover:bg-[#374151]'
            }`}
          >
            {isInWatchlist ? <BookmarkCheck className="w-4 h-4 text-emerald-400" /> : <Bookmark className="w-4 h-4 text-slate-400" />}
            {isInWatchlist ? 'WATCHING' : '+ WATCHLIST'}
          </button>

          <button
            onClick={() => onOpenTradeModal(stock.symbol)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-sm text-xs uppercase tracking-widest transition-colors shadow-sm"
          >
            <DollarSign className="w-4 h-4 stroke-[2.5]" />
            EXECUTE SIM
          </button>
        </div>
      </div>

      {/* Main Stock Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
        {/* Price & Change Large Display */}
        <div className="lg:col-span-5 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#1F2937] pb-5 lg:pb-0 lg:pr-6">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-500" /> Live Terminal Quote
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-white font-mono tracking-tight">
              ${stock.price.toFixed(2)}
            </span>
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-bold font-mono border ${
                isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}
            >
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{isPositive ? '+' : ''}${stock.change.toFixed(2)}</span>
              <span>({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
            </div>
          </div>

          {/* Day High / Low Bar */}
          <div className="mt-4 bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5">
              <span>DAY LOW: ${stock.low.toFixed(2)}</span>
              <span>DAY HIGH: ${stock.high.toFixed(2)}</span>
            </div>
            <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden relative">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, ((stock.price - stock.low) / (stock.high - stock.low || 1)) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Financial & Valuation Metrics Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Market Cap</div>
            <div className="text-sm font-bold font-mono text-white mt-1">{formatMarketCap(stock.marketCap)}</div>
          </div>

          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">P/E Ratio</div>
            <div className="text-sm font-bold font-mono text-white mt-1">{stock.peRatio.toFixed(1)}</div>
          </div>

          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">EPS (TTM)</div>
            <div className="text-sm font-bold font-mono text-white mt-1">${stock.eps.toFixed(2)}</div>
          </div>

          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Beta (Volatility)</div>
            <div className="text-sm font-bold font-mono text-white mt-1">{stock.beta.toFixed(2)}</div>
          </div>

          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Div Yield</div>
            <div className="text-sm font-bold font-mono text-white mt-1">{stock.dividendYield.toFixed(2)}%</div>
          </div>

          <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Volume</div>
            <div className="text-sm font-bold font-mono text-white mt-1">
              {(stock.volume / 1e6).toFixed(1)}M <span className="text-[10px] text-slate-500 font-normal">SHARES</span>
            </div>
          </div>
        </div>
      </div>

      {/* 52-Week Range & Technical Indicators Row */}
      <div className="mt-5 pt-4 border-t border-[#1F2937] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* 52-Week Range Bar */}
        <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937]">
          <div className="flex justify-between text-slate-400 text-[11px] font-mono mb-1.5">
            <span>52W LOW: ${stock.fiftyTwoWeekLow.toFixed(2)}</span>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">52W RANGE</span>
            <span>52W HIGH: ${stock.fiftyTwoWeekHigh.toFixed(2)}</span>
          </div>
          <div className="w-full bg-[#1F2937] h-1.5 rounded-none overflow-hidden relative">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${currentPosPct}%` }}
            />
          </div>
        </div>

        {/* Technical Signals Summary */}
        <div className="bg-[#0F1115] p-3 rounded-sm border border-[#1F2937] flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">RSI Momentum (14)</span>
            <span className="font-mono text-sm font-bold text-white mt-0.5 block">{stock.rsi}</span>
          </div>
          <div className={`px-2.5 py-1 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider border ${rsiColor}`}>
            {rsiStatus}
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">SMA20</span>
            <span className="font-mono text-slate-200 font-bold text-xs mt-0.5 block">${stock.sma20.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
