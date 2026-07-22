import React, { useState } from 'react';
import { WatchlistItem, PortfolioPosition, StockQuote, RiskProfile } from '../types/stock';
import { Bookmark, PieChart as PieIcon, Plus, Trash2, TrendingUp, TrendingDown, DollarSign, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

interface WatchlistAndPortfolioProps {
  watchlist: WatchlistItem[];
  portfolio: PortfolioPosition[];
  stocks: StockQuote[];
  onSelectSymbol: (symbol: string) => void;
  onRemoveWatchlist: (symbol: string) => void;
  onAddPosition: (position: Omit<PortfolioPosition, 'id'>) => void;
  onRemovePosition: (id: string) => void;
  riskProfile: RiskProfile;
}

export const WatchlistAndPortfolio: React.FC<WatchlistAndPortfolioProps> = ({
  watchlist,
  portfolio,
  stocks,
  onSelectSymbol,
  onRemoveWatchlist,
  onAddPosition,
  onRemovePosition,
  riskProfile
}) => {
  const [activeTab, setActiveTab] = useState<'watchlist' | 'portfolio'>('watchlist');

  // New Position Modal Form State
  const [showAddTrade, setShowAddTrade] = useState(false);
  const [tradeSymbol, setTradeSymbol] = useState(stocks[0]?.symbol || 'NVDA');
  const [tradeShares, setTradeShares] = useState(10);
  const [tradeAvgPrice, setTradeAvgPrice] = useState(120.00);

  // Map stock prices for portfolio calculations
  const stockMap = stocks.reduce((acc, s) => {
    acc[s.symbol] = s;
    return acc;
  }, {} as Record<string, StockQuote>);

  // Portfolio aggregates
  let totalPortfolioValue = 0;
  let totalCostBasis = 0;

  const enrichedPortfolio = portfolio.map((pos) => {
    const currentQuote = stockMap[pos.symbol];
    const currentPrice = currentQuote ? currentQuote.price : pos.avgPrice;
    const positionValue = currentPrice * pos.shares;
    const costValue = pos.avgPrice * pos.shares;
    const returnDollar = positionValue - costValue;
    const returnPct = costValue > 0 ? (returnDollar / costValue) * 100 : 0;

    totalPortfolioValue += positionValue;
    totalCostBasis += costValue;

    return {
      ...pos,
      currentPrice,
      positionValue,
      costValue,
      returnDollar,
      returnPct,
      sector: currentQuote ? currentQuote.sector : 'Other'
    };
  });

  const totalReturnDollar = totalPortfolioValue - totalCostBasis;
  const totalReturnPct = totalCostBasis > 0 ? (totalReturnDollar / totalCostBasis) * 100 : 0;

  // Sector Breakdown data for Pie Chart
  const sectorDataMap: Record<string, number> = {};
  enrichedPortfolio.forEach((p) => {
    sectorDataMap[p.sector] = (sectorDataMap[p.sector] || 0) + p.positionValue;
  });

  const sectorChartData = Object.keys(sectorDataMap).map((sec) => ({
    name: sec,
    value: sectorDataMap[sec]
  }));

  const COLORS = ['#10b981', '#06b6d4', '#818cf8', '#f59e0b', '#ec4899', '#a855f7'];

  const handleAddTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPosition({
      symbol: tradeSymbol,
      shares: Number(tradeShares),
      avgPrice: Number(tradeAvgPrice),
      purchaseDate: new Date().toISOString().split('T')[0]
    });
    setShowAddTrade(false);
  };

  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-sm p-5 shadow-2xl space-y-4">
      {/* Tab Switcher */}
      <div className="flex items-center justify-between border-b border-[#1F2937] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'watchlist'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0F1115] text-slate-400 hover:text-slate-200 border border-[#1F2937]'
            }`}
          >
            <Bookmark className="w-4 h-4" /> WATCHLIST ({watchlist.length})
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'portfolio'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0F1115] text-slate-400 hover:text-slate-200 border border-[#1F2937]'
            }`}
          >
            <PieIcon className="w-4 h-4" /> VIRTUAL PORTFOLIO ({portfolio.length})
          </button>
        </div>

        {activeTab === 'portfolio' && (
          <button
            onClick={() => setShowAddTrade(!showAddTrade)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1F2937] hover:bg-[#374151] text-slate-200 border border-[#374151] rounded-sm text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" /> LOG POSITION
          </button>
        )}
      </div>

      {/* WATCHLIST TAB */}
      {activeTab === 'watchlist' && (
        <div className="space-y-3">
          {watchlist.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs uppercase tracking-wider">
              Your watchlist is empty. Click "+ WATCHLIST" on any stock overview card to start tracking.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {watchlist.map((item) => {
                const stock = stockMap[item.symbol];
                if (!stock) return null;
                const isPos = stock.change >= 0;

                return (
                  <div
                    key={item.symbol}
                    className="bg-[#0F1115] border border-[#1F2937] rounded-sm p-3.5 flex items-center justify-between hover:border-emerald-500/50 transition-colors cursor-pointer"
                    onClick={() => onSelectSymbol(item.symbol)}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-white">{stock.symbol}</span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[120px] uppercase">{stock.name}</span>
                      </div>
                      <div className="text-xs font-mono font-bold text-slate-200 mt-1">${stock.price.toFixed(2)}</div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className={`text-xs font-mono font-bold text-right ${
                          isPos ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        <div>{isPos ? '+' : ''}${stock.change.toFixed(2)}</div>
                        <div className="text-[10px]">({isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%)</div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveWatchlist(item.symbol);
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-sm hover:bg-[#1F2937]"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PORTFOLIO TAB */}
      {activeTab === 'portfolio' && (
        <div className="space-y-5">
          {/* Portfolio Summary Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#0F1115] p-3.5 rounded-sm border border-[#1F2937]">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Total Value</span>
              <div className="text-xl font-mono font-extrabold text-white mt-0.5">
                ${totalPortfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>

            <div className="bg-[#0F1115] p-3.5 rounded-sm border border-[#1F2937]">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Unrealized P/L</span>
              <div
                className={`text-xl font-mono font-extrabold mt-0.5 ${
                  totalReturnDollar >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {totalReturnDollar >= 0 ? '+' : ''}${totalReturnDollar.toFixed(2)} ({totalReturnPct.toFixed(2)}%)
              </div>
            </div>

            <div className="bg-[#0F1115] p-3.5 rounded-sm border border-[#1F2937] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Risk Profile</span>
                <span className="text-xs font-bold text-emerald-400 font-mono mt-0.5 block uppercase">{riskProfile.level} COMPLIANT</span>
              </div>
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
          </div>

          {/* Add Trade Form Modal / Inline */}
          {showAddTrade && (
            <form onSubmit={handleAddTradeSubmit} className="bg-[#0F1115] border border-[#1F2937] rounded-sm p-4 text-xs space-y-3">
              <h4 className="font-bold text-emerald-400 uppercase tracking-widest text-[10px]">Log Virtual Position</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Ticker</label>
                  <select
                    value={tradeSymbol}
                    onChange={(e) => {
                      setTradeSymbol(e.target.value);
                      const q = stockMap[e.target.value];
                      if (q) setTradeAvgPrice(q.price);
                    }}
                    className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2 uppercase"
                  >
                    {stocks.map((s) => (
                      <option key={s.symbol} value={s.symbol}>
                        {s.symbol} (${s.price.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Shares</label>
                  <input
                    type="number"
                    min="1"
                    value={tradeShares}
                    onChange={(e) => setTradeShares(Number(e.target.value))}
                    className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Avg Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeAvgPrice}
                    onChange={(e) => setTradeAvgPrice(Number(e.target.value))}
                    className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTrade(false)}
                  className="px-3 py-1.5 bg-[#1F2937] text-slate-300 rounded-sm uppercase tracking-wider text-[10px] font-bold"
                >
                  CANCEL
                </button>
                <button type="submit" className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-sm uppercase tracking-wider text-[10px]">
                  SAVE POSITION
                </button>
              </div>
            </form>
          )}

          {/* Positions Table & Sector Breakdown Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Table */}
            <div className="lg:col-span-8 overflow-x-auto border border-[#1F2937] rounded-sm bg-[#0F1115]">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#1F2937] text-slate-500 uppercase text-[10px] tracking-wider bg-[#111827]">
                    <th className="py-2.5 px-3">Symbol</th>
                    <th className="py-2.5 px-3">Shares</th>
                    <th className="py-2.5 px-3">Avg Cost</th>
                    <th className="py-2.5 px-3">Current</th>
                    <th className="py-2.5 px-3">Value</th>
                    <th className="py-2.5 px-3 text-right">Return</th>
                    <th className="py-2.5 px-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2937]">
                  {enrichedPortfolio.map((pos) => {
                    const isProfit = pos.returnDollar >= 0;
                    return (
                      <tr key={pos.id} className="hover:bg-[#111827] cursor-pointer" onClick={() => onSelectSymbol(pos.symbol)}>
                        <td className="py-2.5 px-3 font-bold text-white">{pos.symbol}</td>
                        <td className="py-2.5 px-3 text-slate-300">{pos.shares}</td>
                        <td className="py-2.5 px-3 text-slate-400">${pos.avgPrice.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-slate-200">${pos.currentPrice.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-100">${pos.positionValue.toFixed(2)}</td>
                        <td className={`py-2.5 px-3 text-right font-bold ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isProfit ? '+' : ''}${pos.returnDollar.toFixed(2)} ({isProfit ? '+' : ''}{pos.returnPct.toFixed(2)}%)
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemovePosition(pos.id);
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Sector Pie Chart */}
            <div className="lg:col-span-4 bg-[#0F1115] p-3 rounded-sm border border-[#1F2937] flex flex-col justify-center items-center">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">Sector Allocation</span>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sectorChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {sectorChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`$${Number(val).toFixed(2)}`, 'Allocation']}
                      contentStyle={{ backgroundColor: '#0F1115', borderColor: '#1F2937', borderRadius: '2px', fontSize: '11px', fontFamily: 'monospace' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
