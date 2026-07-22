export type RiskLevel = 'Conservative' | 'Moderate' | 'Growth' | 'Aggressive' | 'Speculative';

export interface StockQuote {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
  avgVolume: number;
  marketCap: number; // in USD
  peRatio: number;
  eps: number;
  dividendYield: number; // e.g. 1.5 for 1.5%
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  beta: number;
  // Technical Indicators
  rsi: number;
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
  };
  sma20: number;
  sma50: number;
  sma200: number;
  lastUpdated: string;
}

export interface PricePoint {
  timestamp: string;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  rsi?: number;
  sma20?: number;
  sma50?: number;
  upperBB?: number;
  lowerBB?: number;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  url: string;
  sentiment: 'bullish' | 'neutral' | 'bearish';
  summary: string;
  relatedSymbols: string[];
  impactScore: number; // 1-10
}

export interface AIStockAnalysis {
  symbol: string;
  companyOverview: string;
  valuationRating: 'Strong Buy' | 'Buy' | 'Hold' | 'Underperform' | 'Sell';
  targetPrice: number;
  upsidePotentialPct: number;
  bullCase: string[];
  bearCase: string[];
  keyCatalysts: string[];
  riskLevel: RiskLevel;
  riskFactors: string[];
  summary: string;
  financialHealthScore: number; // 1 - 100
  growthScore: number; // 1 - 100
  valuationScore: number; // 1 - 100
  moatScore: number; // 1 - 100
  groundingSources?: { title: string; url: string }[];
  lastUpdated: string;
}

export interface RiskProfile {
  id: string;
  name: string;
  level: RiskLevel;
  targetReturnPct: number; // e.g. 12%
  maxDrawdownTolerancePct: number; // e.g. 15%
  volatilityThresholdPct: number; // max allowed daily volatility %
  sectorsOfPreference: string[];
  avoidSectors: string[];
  maxSinglePositionPct: number; // max allocation per stock
  alertsEnabled: boolean;
}

export type AlertType = 
  | 'price_above' 
  | 'price_below' 
  | 'pct_change' 
  | 'rsi_oversold' 
  | 'rsi_overbought' 
  | 'volatility_spike'
  | 'ai_risk_warning';

export interface AlertTrigger {
  id: string;
  symbol: string;
  type: AlertType;
  threshold: number;
  triggered: boolean;
  triggeredAt?: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  recommendation?: string;
  createdAt: string;
}

export interface WatchlistItem {
  symbol: string;
  addedAt: string;
  targetPriceBuy?: number;
  targetPriceSell?: number;
  notes?: string;
}

export interface PortfolioPosition {
  id: string;
  symbol: string;
  shares: number;
  avgPrice: number;
  purchaseDate: string;
}

export interface AskAIMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
