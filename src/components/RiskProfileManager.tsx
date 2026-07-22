import React, { useState } from 'react';
import { RiskProfile, RiskLevel } from '../types/stock';
import { DEFAULT_RISK_PROFILES } from '../data/mockStockDatabase';
import { Shield, ShieldAlert, Sliders, Check, AlertCircle, X } from 'lucide-react';

interface RiskProfileManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: RiskProfile;
  onSaveProfile: (profile: RiskProfile) => void;
}

export const RiskProfileManager: React.FC<RiskProfileManagerProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile
}) => {
  const [profile, setProfile] = useState<RiskProfile>(currentProfile);

  if (!isOpen) return null;

  const allSectors = [
    'Technology',
    'Semiconductors',
    'Healthcare',
    'Financials',
    'Consumer Cyclical',
    'Utilities',
    'Consumer Staples',
    'ETF',
    'Crypto'
  ];

  const handleSelectPreset = (preset: RiskProfile) => {
    setProfile(preset);
  };

  const handleToggleSector = (sector: string) => {
    const exists = profile.sectorsOfPreference.includes(sector);
    const updated = exists
      ? profile.sectorsOfPreference.filter((s) => s !== sector)
      : [...profile.sectorsOfPreference, sector];
    setProfile({ ...profile, sectorsOfPreference: updated });
  };

  const handleSave = () => {
    onSaveProfile(profile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111827] border border-[#1F2937] rounded-sm w-full max-w-2xl shadow-2xl p-6 relative my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-sm hover:bg-[#1F2937] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-[#1F2937] pb-4 mb-5">
          <div className="w-8 h-8 rounded-sm bg-emerald-500 flex items-center justify-center text-black font-bold">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">Risk Profile & Alert Logic</h2>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5">Customize target returns, drawdown tolerance & automated triggers</p>
          </div>
        </div>

        {/* Preset Selector Tabs */}
        <div className="mb-6">
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2">
            Select Risk Profile Preset
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DEFAULT_RISK_PROFILES.map((preset) => {
              const isSelected = profile.level === preset.level;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-sm border text-left transition-colors relative ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-mono'
                      : 'bg-[#0F1115] border-[#1F2937] text-slate-300 hover:bg-[#1F2937]'
                  }`}
                >
                  <div className="font-bold text-xs uppercase">{preset.level}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">Target: {preset.targetReturnPct}%</div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 absolute top-2 right-2" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Risk Parameters */}
        <div className="space-y-5 bg-[#0F1115] p-4 rounded-sm border border-[#1F2937] text-xs text-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Target Return Slider */}
            <div>
              <div className="flex justify-between font-medium mb-1">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Target Return %:</span>
                <span className="font-mono font-bold text-emerald-400">{profile.targetReturnPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                value={profile.targetReturnPct}
                onChange={(e) => setProfile({ ...profile, targetReturnPct: Number(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Max Drawdown Tolerance */}
            <div>
              <div className="flex justify-between font-medium mb-1">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Max Drawdown Tolerance %:</span>
                <span className="font-mono font-bold text-rose-400">{profile.maxDrawdownTolerancePct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                value={profile.maxDrawdownTolerancePct}
                onChange={(e) => setProfile({ ...profile, maxDrawdownTolerancePct: Number(e.target.value) })}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Volatility Threshold */}
            <div>
              <div className="flex justify-between font-medium mb-1">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Volatility Threshold %:</span>
                <span className="font-mono font-bold text-amber-400">{profile.volatilityThresholdPct}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="6.0"
                step="0.1"
                value={profile.volatilityThresholdPct}
                onChange={(e) => setProfile({ ...profile, volatilityThresholdPct: Number(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Max Single Position Allocation */}
            <div>
              <div className="flex justify-between font-medium mb-1">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Max Position Allocation %:</span>
                <span className="font-mono font-bold text-cyan-400">{profile.maxSinglePositionPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                value={profile.maxSinglePositionPct}
                onChange={(e) => setProfile({ ...profile, maxSinglePositionPct: Number(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Preferred Sectors Multiselect */}
          <div className="pt-3 border-t border-[#1F2937]">
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2">
              Preferred Sectors (Higher Alert Priority)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allSectors.map((sec) => {
                const active = profile.sectorsOfPreference.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleToggleSector(sec)}
                    className={`px-2.5 py-1 rounded-sm text-xs font-mono font-medium border transition-colors uppercase ${
                      active
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40'
                        : 'bg-[#111827] text-slate-400 border-[#1F2937] hover:text-slate-200'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-[#1F2937]">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1F2937] hover:bg-[#374151] text-slate-300 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-sm text-xs uppercase tracking-widest transition-colors shadow-sm"
          >
            SAVE RISK PROFILE
          </button>
        </div>
      </div>
    </div>
  );
};
