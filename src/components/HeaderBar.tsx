import React, { useState, useEffect } from 'react';
import { MarketIndex, StockQuote, RiskProfile, AlertTrigger } from '../types/stock';
import { Search, Bell, TrendingUp, TrendingDown, Cpu, Shield, Sparkles, Sliders, ChevronDown } from 'lucide-react';

interface HeaderBarProps {
  indices: MarketIndex[];
  stocks: StockQuote[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  riskProfile: RiskProfile;
  onOpenRiskProfile: () => void;
  alerts: AlertTrigger[];
  onOpenAlerts: () => void;
  onOpenAskAI: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  indices,
  stocks,
  selectedSymbol,
  onSelectSymbol,
  riskProfile,
  onOpenRiskProfile,
  alerts,
  onOpenAlerts,
  onOpenAskAI
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const unreadAlertsCount = alerts.filter(a => a.triggered).length;

  const filteredStocks = stocks.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <header className="bg-[#111827] border-b border-[#1F2937] text-[#D1D5DB] sticky top-0 z-40">
      {/* Top Ticker Marquee Bar */}
      <div className="bg-[#0F1115] border-b border-[#1F2937] px-6 py-2 overflow-x-auto no-scrollbar text-xs flex items-center gap-6 whitespace-nowrap">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-500">Market Open</span>
        </div>
        <div className="flex items-center space-x-6 border-l border-[#1F2937] pl-6 text-xs font-medium uppercase tracking-wider">
          {indices.map((index) => {
            const isPositive = index.change >= 0;
            return (
              <div key={index.symbol} className="flex items-center gap-1.5">
                <span className="text-slate-400 font-sans">{index.name}</span>
                <span className="font-mono text-white">{index.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                <span
                  className={`font-mono text-[11px] ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {index.changePercent.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        {/* Logo & Brand Title */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectSymbol('NVDA')}>
          <div className="bg-emerald-500 w-8 h-8 rounded-sm flex items-center justify-center font-bold text-black text-lg">
            Σ
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-white font-sans">
              STOCKSENSE<span className="font-light opacity-50">AI</span>
            </span>
            <span className="bg-[#1F2937] text-emerald-400 border border-[#374151] px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider">
              QUANTUM
            </span>
          </div>
        </div>

        {/* Global Stock Search Bar */}
        <div className="relative flex-1 max-w-md">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="SEARCH TICKER, COMPANY OR SECTOR..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              className="w-full bg-[#0F1115] text-slate-100 text-xs font-mono rounded-sm pl-9 pr-4 py-2 border border-[#1F2937] focus:outline-none focus:border-emerald-500 placeholder:text-slate-600 placeholder:font-sans uppercase tracking-wider"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchOpen && searchQuery.trim() && (
            <div
              className="absolute top-full left-0 right-0 mt-1 bg-[#111827] border border-[#1F2937] rounded-sm shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto"
              onMouseLeave={() => setIsSearchOpen(false)}
            >
              <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-slate-500 font-bold bg-[#0F1115] border-b border-[#1F2937]">
                Matching Securities
              </div>
              {filteredStocks.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-500 text-center uppercase tracking-wider">No securities found</div>
              ) : (
                filteredStocks.map((stock) => {
                  const isPos = stock.change >= 0;
                  return (
                    <button
                      key={stock.symbol}
                      onClick={() => {
                        onSelectSymbol(stock.symbol);
                        setSearchQuery('');
                        setIsSearchOpen(false);
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-[#1F2937] transition-colors border-b border-[#1F2937]/60 text-left"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white font-mono text-sm">{stock.symbol}</span>
                          <span className="text-xs text-slate-400 truncate max-w-[150px] sm:max-w-[200px]">{stock.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">{stock.sector} • {stock.industry}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-white">${stock.price.toFixed(2)}</div>
                        <div className={`text-xs font-mono ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Active Risk Profile Button */}
          <button
            onClick={onOpenRiskProfile}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#1F2937] hover:bg-[#374151] border border-[#374151] rounded-sm text-xs font-medium text-slate-200 transition-colors"
            title="Configure User Risk Profile & Alerts"
          >
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden md:inline text-[10px] uppercase tracking-wider text-slate-400 font-bold">RISK:</span>
            <span className="font-bold text-amber-400 font-mono text-[11px] uppercase">{riskProfile.level}</span>
          </button>

          {/* Ask AI Analyst Button */}
          <button
            onClick={onOpenAskAI}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-sm text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span className="hidden sm:inline">AI ANALYST</span>
          </button>

          {/* Alerts Notification Bell */}
          <button
            onClick={onOpenAlerts}
            className="relative p-2 bg-[#1F2937] hover:bg-[#374151] border border-[#374151] rounded-sm text-slate-300 transition-colors"
            title="Notifications & Smart Risk Alerts"
          >
            <Bell className="w-4 h-4 text-slate-300" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center border border-[#0F1115]">
                {unreadAlertsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
