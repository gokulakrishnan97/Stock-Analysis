import React, { useState } from 'react';
import { PricePoint } from '../types/stock';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { Layers, Eye, RefreshCw, BarChart2, TrendingUp, SlidersHorizontal } from 'lucide-react';

interface StockChartProps {
  symbol: string;
  history: PricePoint[];
  range: string;
  onRangeChange: (newRange: string) => void;
  isLoading?: boolean;
}

export const StockChart: React.FC<StockChartProps> = ({
  symbol,
  history,
  range,
  onRangeChange,
  isLoading = false
}) => {
  const [chartType, setChartType] = useState<'area' | 'line'>('area');
  const [showSMA20, setShowSMA20] = useState(true);
  const [showSMA50, setShowSMA50] = useState(true);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(true);

  const ranges = ['1D', '1W', '1M', '6M', '1Y', '5Y'];

  if (!history || history.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        Loading historical chart data for {symbol}...
      </div>
    );
  }

  // Calculate overall performance % in selected range
  const startPrice = history[0].close;
  const endPrice = history[history.length - 1].close;
  const priceChange = endPrice - startPrice;
  const pctChange = (priceChange / startPrice) * 100;
  const isPositive = priceChange >= 0;

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: PricePoint = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-700/80 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-mono text-slate-200 min-w-[200px]">
          <div className="text-slate-400 font-sans font-semibold border-b border-slate-800 pb-1.5 mb-2 flex justify-between">
            <span>{data.date}</span>
            <span className="text-emerald-400">{symbol}</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Close:</span>
              <span className="font-bold text-white">${data.close.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Open: ${data.open.toFixed(2)}</span>
              <span>High: ${data.high.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Low: ${data.low.toFixed(2)}</span>
              <span>Vol: {(data.volume / 1e6).toFixed(2)}M</span>
            </div>
            {data.sma20 && showSMA20 && (
              <div className="flex justify-between text-[11px] text-cyan-400 pt-1 border-t border-slate-800/80">
                <span>SMA20:</span>
                <span>${data.sma20.toFixed(2)}</span>
              </div>
            )}
            {data.sma50 && showSMA50 && (
              <div className="flex justify-between text-[11px] text-indigo-400">
                <span>SMA50:</span>
                <span>${data.sma50.toFixed(2)}</span>
              </div>
            )}
            {data.rsi && showRSI && (
              <div className="flex justify-between text-[11px] text-amber-400">
                <span>RSI(14):</span>
                <span>{data.rsi}</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-sm p-5 shadow-2xl space-y-4">
      {/* Chart Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F2937] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white font-mono uppercase tracking-tight">{symbol} Technical Chart</h3>
            <span
              className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-sm uppercase tracking-wider border ${
                isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}
            >
              {isPositive ? '+' : ''}
              {pctChange.toFixed(2)}% ({range})
            </span>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">Real-Time Technical Indicators & Volume Profile</p>
        </div>

        {/* Timeframe Range Selector Pills */}
        <div className="flex items-center gap-1 bg-[#0F1115] p-1 rounded-sm border border-[#1F2937]">
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => onRangeChange(r)}
              className={`px-3 py-1 rounded-sm text-xs font-bold font-mono transition-colors uppercase ${
                range === r
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1F2937]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Technical Indicator Toggle Chips */}
      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1 mr-1">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Overlays:
        </span>

        <button
          onClick={() => setChartType(chartType === 'area' ? 'line' : 'area')}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            chartType === 'area' ? 'bg-[#1F2937] text-emerald-400 border-emerald-500/40' : 'bg-[#0F1115] text-slate-400 border-[#1F2937]'
          }`}
        >
          {chartType === 'area' ? 'Area Fill' : 'Line View'}
        </button>

        <button
          onClick={() => setShowSMA20(!showSMA20)}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            showSMA20 ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 'bg-[#0F1115] text-slate-500 border-[#1F2937]'
          }`}
        >
          SMA 20
        </button>

        <button
          onClick={() => setShowSMA50(!showSMA50)}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            showSMA50 ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-[#0F1115] text-slate-500 border-[#1F2937]'
          }`}
        >
          SMA 50
        </button>

        <button
          onClick={() => setShowBollinger(!showBollinger)}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            showBollinger ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : 'bg-[#0F1115] text-slate-500 border-[#1F2937]'
          }`}
        >
          Bollinger
        </button>

        <button
          onClick={() => setShowVolume(!showVolume)}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            showVolume ? 'bg-teal-500/10 text-teal-400 border-teal-500/30' : 'bg-[#0F1115] text-slate-500 border-[#1F2937]'
          }`}
        >
          Volume
        </button>

        <button
          onClick={() => setShowRSI(!showRSI)}
          className={`px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-wider transition-colors ${
            showRSI ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-[#0F1115] text-slate-500 border-[#1F2937]'
          }`}
        >
          RSI
        </button>
      </div>

      {/* Primary Price Chart Canvas */}
      <div className="h-[340px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity={0.25} />
                <stop offset="95%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="2 2" stroke="#1F2937" vertical={false} />
            <XAxis dataKey="date" stroke="#4B5563" tick={{ fontSize: 10, fontFamily: 'monospace' }} tickLine={false} axisLine={{ stroke: '#1F2937' }} />
            <YAxis
              domain={['auto', 'auto']}
              stroke="#4B5563"
              tick={{ fontSize: 10, fontFamily: 'monospace' }}
              tickFormatter={(v) => `$${v}`}
              tickLine={false}
              axisLine={{ stroke: '#1F2937' }}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Bollinger Bands Fill */}
            {showBollinger && (
              <>
                <Line type="monotone" dataKey="upperBB" stroke="#c084fc" strokeDasharray="3 3" dot={false} strokeWidth={1} />
                <Line type="monotone" dataKey="lowerBB" stroke="#c084fc" strokeDasharray="3 3" dot={false} strokeWidth={1} />
              </>
            )}

            {/* Main Price Area / Line */}
            {chartType === 'area' ? (
              <Area
                type="monotone"
                dataKey="close"
                stroke={isPositive ? '#10b981' : '#f43f5e'}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorPrice)"
              />
            ) : (
              <Line
                type="monotone"
                dataKey="close"
                stroke={isPositive ? '#10b981' : '#f43f5e'}
                strokeWidth={2}
                dot={false}
              />
            )}

            {/* Moving Averages */}
            {showSMA20 && <Line type="monotone" dataKey="sma20" stroke="#06b6d4" dot={false} strokeWidth={1.5} />}
            {showSMA50 && <Line type="monotone" dataKey="sma50" stroke="#818cf8" dot={false} strokeWidth={1.5} />}

            {/* Volume Overlay Bars */}
            {showVolume && <Bar dataKey="volume" yAxisId="volumeAxis" fill="#374151" opacity={0.5} radius={[0, 0, 0, 0]} />}
            <YAxis id="volumeAxis" yAxisId="volumeAxis" orientation="right" hide domain={[0, 'dataMax * 3']} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Sub-Chart: RSI Oscillator Panel */}
      {showRSI && (
        <div className="border-t border-[#1F2937] pt-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              RSI (14) MOMENTUM OSCILLATOR
            </span>
            <span className="text-amber-400 font-bold font-mono text-xs">
              RSI: {history[history.length - 1]?.rsi || 50}
            </span>
          </div>
          <div className="h-[90px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="date" hide />
                <YAxis domain={[0, 100]} ticks={[30, 50, 70]} stroke="#4B5563" tick={{ fontSize: 10, fontFamily: 'monospace' }} axisLine={false} />
                <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: '70 OVERBOUGHT', fill: '#f59e0b', fontSize: 9 }} />
                <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" label={{ value: '30 OVERSOLD', fill: '#10b981', fontSize: 9 }} />
                <Line type="monotone" dataKey="rsi" stroke="#fbbf24" strokeWidth={1.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
