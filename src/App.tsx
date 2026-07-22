import React, { useState, useEffect } from 'react';
import { StockQuote, PricePoint, MarketIndex, AIStockAnalysis, RiskProfile, AlertTrigger, WatchlistItem, PortfolioPosition, NewsItem } from './types/stock';
import { DEFAULT_RISK_PROFILES, generateInitialAlerts } from './data/mockStockDatabase';
import { HeaderBar } from './components/HeaderBar';
import { StockOverviewCard } from './components/StockOverviewCard';
import { StockChart } from './components/StockChart';
import { AIPoweredAnalysis } from './components/AIPoweredAnalysis';
import { RiskProfileManager } from './components/RiskProfileManager';
import { AlertsManager } from './components/AlertsManager';
import { WatchlistAndPortfolio } from './components/WatchlistAndPortfolio';
import { AskAIAnalystModal } from './components/AskAIAnalystModal';
import { MarketNewsFeed } from './components/MarketNewsFeed';
import { Bell, Sparkles, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function App() {
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NVDA');
  const [selectedRange, setSelectedRange] = useState<string>('1M');
  const [history, setHistory] = useState<PricePoint[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIStockAnalysis | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // User Risk Profile
  const [riskProfile, setRiskProfile] = useState<RiskProfile>(DEFAULT_RISK_PROFILES[1]); // Moderate
  const [alerts, setAlerts] = useState<AlertTrigger[]>(generateInitialAlerts());

  // Watchlist & Virtual Portfolio State
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([
    { symbol: 'NVDA', addedAt: new Date().toISOString() },
    { symbol: 'AAPL', addedAt: new Date().toISOString() },
    { symbol: 'TSLA', addedAt: new Date().toISOString() },
    { symbol: 'AMD', addedAt: new Date().toISOString() }
  ]);

  const [portfolio, setPortfolio] = useState<PortfolioPosition[]>([
    { id: 'p1', symbol: 'NVDA', shares: 25, avgPrice: 110.00, purchaseDate: '2024-05-15' },
    { id: 'p2', symbol: 'MSFT', shares: 10, avgPrice: 420.00, purchaseDate: '2024-06-01' },
    { id: 'p3', symbol: 'SPY', shares: 15, avgPrice: 530.00, purchaseDate: '2024-04-10' }
  ]);

  const [news, setNews] = useState<NewsItem[]>([]);

  // Modals Visibility State
  const [isRiskProfileOpen, setIsRiskProfileOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isAskAIOpen, setIsAskAIOpen] = useState(false);

  // Active Toast Alert Banner
  const [bannerAlert, setBannerAlert] = useState<AlertTrigger | null>(null);

  // 1. Initial Data Fetch & Poll Quotes
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [quotesRes, indicesRes, newsRes] = await Promise.all([
          fetch('/api/stock/quotes'),
          fetch('/api/market/indices'),
          fetch('/api/news')
        ]);

        if (quotesRes.ok) setStocks(await quotesRes.json());
        if (indicesRes.ok) setIndices(await indicesRes.json());
        if (newsRes.ok) setNews(await newsRes.json());
      } catch (err) {
        console.error('Failed to load initial stock API data:', err);
      }
    };

    fetchInitialData();

    // Poll live tick prices every 4 seconds
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/stock/quotes');
        if (res.ok) {
          const updated: StockQuote[] = await res.json();
          setStocks(updated);
        }
      } catch (e) {
        // quiet ignore
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // 2. Fetch History & AI Analysis whenever selectedSymbol or range changes
  useEffect(() => {
    const fetchSymbolData = async () => {
      try {
        // Fetch Historical Price Points
        const historyRes = await fetch(`/api/stock/history/${selectedSymbol}?range=${selectedRange}`);
        if (historyRes.ok) {
          setHistory(await historyRes.json());
        }

        // Fetch AI Analysis
        setIsAiLoading(true);
        const aiRes = await fetch('/api/stock/ai-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            symbol: selectedSymbol,
            riskProfileLevel: riskProfile.level
          })
        });

        if (aiRes.ok) {
          setAiAnalysis(await aiRes.json());
        }
      } catch (err) {
        console.error(`Error fetching symbol data for ${selectedSymbol}:`, err);
      } finally {
        setIsAiLoading(false);
      }
    };

    fetchSymbolData();
  }, [selectedSymbol, selectedRange, riskProfile.level]);

  const selectedStock = stocks.find((s) => s.symbol === selectedSymbol) || stocks[0];

  // Refresh AI Analysis Manual Handler
  const handleRefreshAiAnalysis = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/stock/ai-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: selectedSymbol,
          riskProfileLevel: riskProfile.level
        })
      });
      if (res.ok) {
        setAiAnalysis(await res.json());
      }
    } catch (err) {
      console.error('Error refreshing AI report:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Evaluate Risk Alerts whenever risk profile or watchlist changes
  const handleEvaluateRiskAlerts = async (newProfile?: RiskProfile) => {
    const activeProfile = newProfile || riskProfile;
    try {
      const res = await fetch('/api/alerts/evaluate-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          watchlistSymbols: watchlist.map((w) => w.symbol),
          portfolioPositions: portfolio,
          riskProfile: activeProfile
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.alerts && data.alerts.length) {
          setAlerts((prev) => {
            const combined = [...data.alerts, ...prev];
            const uniqueMap = new Map();
            combined.forEach((a) => uniqueMap.set(a.id, a));
            return Array.from(uniqueMap.values());
          });
          // Show top trigger on banner
          setBannerAlert(data.alerts[0]);
        }
      }
    } catch (e) {
      console.error('Error evaluating risk alerts:', e);
    }
  };

  // Watchlist Handlers
  const handleToggleWatchlist = (symbol: string) => {
    const exists = watchlist.some((w) => w.symbol === symbol);
    if (exists) {
      setWatchlist((prev) => prev.filter((w) => w.symbol !== symbol));
    } else {
      setWatchlist((prev) => [...prev, { symbol, addedAt: new Date().toISOString() }]);
    }
  };

  // Portfolio Handlers
  const handleAddPosition = (pos: Omit<PortfolioPosition, 'id'>) => {
    const newPos: PortfolioPosition = {
      ...pos,
      id: `p-${Date.now()}`
    };
    setPortfolio((prev) => [...prev, newPos]);
  };

  const handleRemovePosition = (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
  };

  // Custom Alerts Handlers
  const handleCreateAlert = (newAlert: Omit<AlertTrigger, 'id' | 'createdAt' | 'triggered'>) => {
    const created: AlertTrigger = {
      ...newAlert,
      id: `custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
      triggered: true,
      triggeredAt: 'Just now'
    };
    setAlerts((prev) => [created, ...prev]);
    setBannerAlert(created);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSimulateTrigger = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const updated = { ...a, triggered: true, triggeredAt: 'Simulated Trigger' };
          setBannerAlert(updated);
          return updated;
        }
        return a;
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 flex flex-col">
      {/* Top Header Bar */}
      <HeaderBar
        indices={indices}
        stocks={stocks}
        selectedSymbol={selectedSymbol}
        onSelectSymbol={setSelectedSymbol}
        riskProfile={riskProfile}
        onOpenRiskProfile={() => setIsRiskProfileOpen(true)}
        alerts={alerts}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        onOpenAskAI={() => setIsAskAIOpen(true)}
      />

      {/* Triggered Alert Notification Banner */}
      {bannerAlert && (
        <div className="bg-gradient-to-r from-amber-950/90 via-amber-900/80 to-slate-950 border-b border-amber-500/40 px-4 py-2 text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2 text-amber-200 max-w-4xl truncate">
            <Bell className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
            <span className="font-bold font-mono text-amber-400">[{bannerAlert.symbol}] Alert Triggered:</span>
            <span className="truncate">{bannerAlert.message}</span>
            {bannerAlert.recommendation && (
              <span className="hidden md:inline font-semibold text-emerald-300">
                • Action: {bannerAlert.recommendation}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAlertsOpen(true)}
              className="px-2 py-0.5 bg-amber-500 text-slate-950 font-bold rounded text-[10px] hover:bg-amber-400"
            >
              View All
            </button>
            <button
              onClick={() => setBannerAlert(null)}
              className="text-amber-400 hover:text-white font-bold text-xs px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {selectedStock ? (
          <>
            {/* Top Quote Overview */}
            <StockOverviewCard
              stock={selectedStock}
              isInWatchlist={watchlist.some((w) => w.symbol === selectedStock.symbol)}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTradeModal={(sym) => {
                setSelectedSymbol(sym);
                setIsAlertsOpen(true);
              }}
            />

            {/* Main Interactive Chart & AI Analysis Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Historical Chart */}
              <div className="lg:col-span-7">
                <StockChart
                  symbol={selectedStock.symbol}
                  history={history}
                  range={selectedRange}
                  onRangeChange={setSelectedRange}
                  isLoading={isAiLoading}
                />
              </div>

              {/* Right Column: Grounded Gemini AI Stock Analysis */}
              <div className="lg:col-span-5">
                <AIPoweredAnalysis
                  stock={selectedStock}
                  analysis={aiAnalysis}
                  isLoading={isAiLoading}
                  onRefreshAnalysis={handleRefreshAiAnalysis}
                  riskProfile={riskProfile}
                />
              </div>
            </div>

            {/* Bottom Row: Watchlist & Virtual Portfolio vs Market News Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <WatchlistAndPortfolio
                  watchlist={watchlist}
                  portfolio={portfolio}
                  stocks={stocks}
                  onSelectSymbol={setSelectedSymbol}
                  onRemoveWatchlist={handleToggleWatchlist}
                  onAddPosition={handleAddPosition}
                  onRemovePosition={handleRemovePosition}
                  riskProfile={riskProfile}
                />
              </div>

              <div className="lg:col-span-5">
                <MarketNewsFeed
                  news={news}
                  selectedSymbol={selectedSymbol}
                  onSelectSymbol={setSelectedSymbol}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-slate-400 font-mono">
            Loading stock analysis workspace...
          </div>
        )}
      </main>

      {/* Modals & Slide-overs */}
      <RiskProfileManager
        isOpen={isRiskProfileOpen}
        onClose={() => setIsRiskProfileOpen(false)}
        currentProfile={riskProfile}
        onSaveProfile={(updatedProfile) => {
          setRiskProfile(updatedProfile);
          handleEvaluateRiskAlerts(updatedProfile);
        }}
      />

      <AlertsManager
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        stocks={stocks}
        riskProfile={riskProfile}
        onCreateAlert={handleCreateAlert}
        onDeleteAlert={handleDeleteAlert}
        onSimulateTrigger={handleSimulateTrigger}
      />

      {selectedStock && (
        <AskAIAnalystModal
          isOpen={isAskAIOpen}
          onClose={() => setIsAskAIOpen(false)}
          stock={selectedStock}
        />
      )}

      {/* Clean Professional Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>StockSense AI • Real-Time Stock Analysis & Risk Management</span>
          <span className="text-[11px] text-slate-600">
            Grounded by Gemini 3.6 Flash & Live Financial Data • For Educational & Research Use
          </span>
        </div>
      </footer>
    </div>
  );
}
