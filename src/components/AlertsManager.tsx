import React, { useState } from 'react';
import { AlertTrigger, AlertType, StockQuote, RiskProfile } from '../types/stock';
import { Bell, ShieldAlert, AlertTriangle, Info, Plus, Trash2, Zap, X, CheckCircle2 } from 'lucide-react';

interface AlertsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AlertTrigger[];
  stocks: StockQuote[];
  riskProfile: RiskProfile;
  onCreateAlert: (newAlert: Omit<AlertTrigger, 'id' | 'createdAt' | 'triggered'>) => void;
  onDeleteAlert: (id: string) => void;
  onSimulateTrigger: (id: string) => void;
}

export const AlertsManager: React.FC<AlertsManagerProps> = ({
  isOpen,
  onClose,
  alerts,
  stocks,
  riskProfile,
  onCreateAlert,
  onDeleteAlert,
  onSimulateTrigger
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [symbol, setSymbol] = useState(stocks[0]?.symbol || 'NVDA');
  const [type, setType] = useState<AlertType>('price_above');
  const [threshold, setThreshold] = useState<number>(135.00);

  if (!isOpen) return null;

  const handleSubmitCustomAlert = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateAlert({
      symbol,
      type,
      threshold,
      message: `Custom Alert: ${symbol} ${type.replace('_', ' ')} threshold at ${threshold}.`,
      severity: type.includes('rsi') || type.includes('volatility') ? 'warning' : 'info',
      recommendation: `Check current price action and risk limits for ${symbol}.`
    });
    setShowCreateForm(false);
  };

  const getSeverityBadge = (severity: 'info' | 'warning' | 'critical') => {
    switch (severity) {
      case 'critical':
        return <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-rose-500/10 text-rose-400 border border-rose-500/40 rounded-sm uppercase tracking-wider">CRITICAL</span>;
      case 'warning':
        return <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-amber-500/10 text-amber-400 border border-amber-500/40 rounded-sm uppercase tracking-wider">WARNING</span>;
      default:
        return <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/40 rounded-sm uppercase tracking-wider">INFO</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111827] border border-[#1F2937] rounded-sm w-full max-w-3xl shadow-2xl p-6 relative my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1F2937] pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-amber-500 flex items-center justify-center text-black font-bold">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">Risk Alerts Center</h2>
                <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-500/10 text-emerald-400 rounded-sm border border-emerald-500/30 uppercase">
                  PROFILE: {riskProfile.level}
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5">Real-time risk notifications tailored to your parameters</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-sm text-xs uppercase tracking-wider transition-colors"
            >
              <Plus className="w-4 h-4" /> NEW ALERT
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-sm hover:bg-[#1F2937] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Create Alert Form (Collapsible) */}
        {showCreateForm && (
          <form onSubmit={handleSubmitCustomAlert} className="bg-[#0F1115] border border-[#1F2937] rounded-sm p-4 mb-4 space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Set Custom Alert Trigger</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Symbol</label>
                <select
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2 uppercase"
                >
                  {stocks.map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} - {s.name} (${s.price.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Condition</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AlertType)}
                  className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2"
                >
                  <option value="price_above">Price Rises Above ($)</option>
                  <option value="price_below">Price Drops Below ($)</option>
                  <option value="rsi_overbought">RSI Overbought (&gt; threshold)</option>
                  <option value="rsi_oversold">RSI Oversold (&lt; threshold)</option>
                  <option value="volatility_spike">Daily Volatility Spike (%)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">Threshold</label>
                <input
                  type="number"
                  step="0.01"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full bg-[#111827] border border-[#1F2937] text-slate-100 font-mono rounded-sm p-2"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-3 py-1.5 bg-[#1F2937] text-slate-300 rounded-sm text-[10px] font-bold uppercase tracking-wider"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-sm text-[10px] uppercase tracking-wider"
              >
                CREATE RULE
              </button>
            </div>
          </form>
        )}

        {/* Active Alerts List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {alerts.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs uppercase tracking-wider">
              No active alerts. Click "NEW ALERT" to set up trigger parameters.
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-sm border text-xs transition-colors ${
                  alert.triggered
                    ? 'bg-[#0F1115] border-[#1F2937]'
                    : 'bg-[#0F1115]/50 border-[#1F2937]/50 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-white">{alert.symbol}</span>
                      {getSeverityBadge(alert.severity)}
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{alert.triggeredAt || alert.createdAt}</span>
                    </div>

                    <p className="text-slate-200 text-xs font-medium mt-1">{alert.message}</p>

                    {alert.recommendation && (
                      <div className="bg-[#111827] p-2.5 rounded-sm border border-[#1F2937] text-[11px] text-emerald-300 mt-2 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-200 uppercase text-[10px]">AI Action:</strong> {alert.recommendation}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right side actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSimulateTrigger(alert.id)}
                      className="px-2.5 py-1 bg-[#1F2937] hover:bg-[#374151] text-amber-400 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 border border-amber-500/30"
                      title="Simulate instant price trigger notification"
                    >
                      <Zap className="w-3 h-3 text-amber-400" /> TEST
                    </button>
                    <button
                      onClick={() => onDeleteAlert(alert.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-sm hover:bg-[#1F2937]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
