import { StockQuote, MarketIndex, NewsItem, PricePoint, AIStockAnalysis, RiskProfile, AlertTrigger } from '../types/stock';

export const INITIAL_MARKET_INDICES: MarketIndex[] = [
  { symbol: '^GSPC', name: 'S&P 500', price: 5642.30, change: 38.20, changePercent: 0.68 },
  { symbol: '^IXIC', name: 'NASDAQ', price: 17840.15, change: 165.40, changePercent: 0.94 },
  { symbol: '^DJI', name: 'Dow Jones', price: 40820.60, change: -45.10, changePercent: -0.11 },
  { symbol: '^RUT', name: 'Russell 2000', price: 2185.40, change: 14.80, changePercent: 0.68 },
  { symbol: '^VIX', name: 'VIX Volatility', price: 15.42, change: -0.85, changePercent: -5.22 },
  { symbol: 'BTCUSD', name: 'Bitcoin', price: 64850.00, change: 1820.00, changePercent: 2.89 }
];

export const INITIAL_STOCKS: Record<string, StockQuote> = {
  NVDA: {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'Technology',
    industry: 'Semiconductors',
    price: 128.45,
    change: 4.15,
    changePercent: 3.34,
    open: 124.80,
    high: 129.20,
    low: 124.10,
    prevClose: 124.30,
    volume: 68420100,
    avgVolume: 58200300,
    marketCap: 3160000000000,
    peRatio: 72.8,
    eps: 1.76,
    dividendYield: 0.03,
    fiftyTwoWeekHigh: 140.76,
    fiftyTwoWeekLow: 45.20,
    beta: 1.68,
    rsi: 62.4,
    macd: { macdLine: 2.15, signalLine: 1.80, histogram: 0.35 },
    sma20: 124.10,
    sma50: 118.50,
    sma200: 95.80,
    lastUpdated: new Date().toISOString()
  },
  AAPL: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    industry: 'Consumer Electronics',
    price: 224.20,
    change: -1.30,
    changePercent: -0.58,
    open: 225.80,
    high: 226.90,
    low: 223.50,
    prevClose: 225.50,
    volume: 42150000,
    avgVolume: 48900000,
    marketCap: 3430000000000,
    peRatio: 33.5,
    eps: 6.70,
    dividendYield: 0.45,
    fiftyTwoWeekHigh: 237.23,
    fiftyTwoWeekLow: 164.08,
    beta: 1.05,
    rsi: 48.2,
    macd: { macdLine: -0.45, signalLine: -0.20, histogram: -0.25 },
    sma20: 226.10,
    sma50: 221.40,
    sma200: 198.30,
    lastUpdated: new Date().toISOString()
  },
  MSFT: {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    sector: 'Technology',
    industry: 'Software - Infrastructure',
    price: 448.90,
    change: 5.60,
    changePercent: 1.26,
    open: 444.10,
    high: 450.20,
    low: 443.80,
    prevClose: 443.30,
    volume: 18900000,
    avgVolume: 21500000,
    marketCap: 3330000000000,
    peRatio: 36.2,
    eps: 12.40,
    dividendYield: 0.67,
    fiftyTwoWeekHigh: 468.35,
    fiftyTwoWeekLow: 326.90,
    beta: 0.92,
    rsi: 58.1,
    macd: { macdLine: 1.85, signalLine: 1.40, histogram: 0.45 },
    sma20: 442.80,
    sma50: 435.10,
    sma200: 402.60,
    lastUpdated: new Date().toISOString()
  },
  TSLA: {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    sector: 'Consumer Cyclical',
    industry: 'Auto Manufacturers',
    price: 242.80,
    change: -8.40,
    changePercent: -3.34,
    open: 251.20,
    high: 253.00,
    low: 240.50,
    prevClose: 251.20,
    volume: 98500000,
    avgVolume: 82000000,
    marketCap: 775000000000,
    peRatio: 68.4,
    eps: 3.55,
    dividendYield: 0.00,
    fiftyTwoWeekHigh: 271.00,
    fiftyTwoWeekLow: 138.80,
    beta: 2.35,
    rsi: 71.8, // Overbought
    macd: { macdLine: 4.80, signalLine: 5.20, histogram: -0.40 },
    sma20: 230.50,
    sma50: 205.20,
    sma200: 192.40,
    lastUpdated: new Date().toISOString()
  },
  AMZN: {
    symbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    sector: 'Consumer Cyclical',
    industry: 'Internet Retail',
    price: 186.30,
    change: 2.10,
    changePercent: 1.14,
    open: 184.50,
    high: 187.10,
    low: 183.90,
    prevClose: 184.20,
    volume: 34200000,
    avgVolume: 39500000,
    marketCap: 1940000000000,
    peRatio: 42.1,
    eps: 4.42,
    dividendYield: 0.00,
    fiftyTwoWeekHigh: 201.20,
    fiftyTwoWeekLow: 118.35,
    beta: 1.22,
    rsi: 54.0,
    macd: { macdLine: 0.85, signalLine: 0.60, histogram: 0.25 },
    sma20: 183.20,
    sma50: 181.90,
    sma200: 165.40,
    lastUpdated: new Date().toISOString()
  },
  GOOGL: {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Communication Services',
    industry: 'Internet Content & Information',
    price: 181.50,
    change: 1.80,
    changePercent: 1.00,
    open: 180.10,
    high: 182.40,
    low: 179.80,
    prevClose: 179.70,
    volume: 22100000,
    avgVolume: 26400000,
    marketCap: 2250000000000,
    peRatio: 26.8,
    eps: 6.77,
    dividendYield: 0.44,
    fiftyTwoWeekHigh: 191.75,
    fiftyTwoWeekLow: 120.21,
    beta: 1.08,
    rsi: 52.3,
    macd: { macdLine: 0.40, signalLine: 0.25, histogram: 0.15 },
    sma20: 180.40,
    sma50: 177.80,
    sma200: 156.10,
    lastUpdated: new Date().toISOString()
  },
  META: {
    symbol: 'META',
    name: 'Meta Platforms, Inc.',
    sector: 'Communication Services',
    industry: 'Internet Content & Information',
    price: 512.40,
    change: 8.90,
    changePercent: 1.77,
    open: 504.80,
    high: 514.50,
    low: 503.20,
    prevClose: 503.50,
    volume: 14800000,
    avgVolume: 16200000,
    marketCap: 1300000000000,
    peRatio: 28.4,
    eps: 18.04,
    dividendYield: 0.39,
    fiftyTwoWeekHigh: 542.80,
    fiftyTwoWeekLow: 279.40,
    beta: 1.28,
    rsi: 61.2,
    macd: { macdLine: 3.40, signalLine: 2.80, histogram: 0.60 },
    sma20: 502.10,
    sma50: 488.50,
    sma200: 425.30,
    lastUpdated: new Date().toISOString()
  },
  AMD: {
    symbol: 'AMD',
    name: 'Advanced Micro Devices, Inc.',
    sector: 'Technology',
    industry: 'Semiconductors',
    price: 156.80,
    change: 3.40,
    changePercent: 2.22,
    open: 153.80,
    high: 158.20,
    low: 152.90,
    prevClose: 153.40,
    volume: 48900000,
    avgVolume: 54000000,
    marketCap: 253000000000,
    peRatio: 115.2,
    eps: 1.36,
    dividendYield: 0.00,
    fiftyTwoWeekHigh: 227.30,
    fiftyTwoWeekLow: 93.12,
    beta: 1.72,
    rsi: 28.5, // Oversold trigger candidate
    macd: { macdLine: -3.80, signalLine: -3.10, histogram: -0.70 },
    sma20: 162.40,
    sma50: 168.90,
    sma200: 152.10,
    lastUpdated: new Date().toISOString()
  },
  SPY: {
    symbol: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    sector: 'ETF',
    industry: 'Index Fund',
    price: 562.10,
    change: 3.80,
    changePercent: 0.68,
    open: 559.20,
    high: 563.40,
    low: 558.90,
    prevClose: 558.30,
    volume: 45000000,
    avgVolume: 58000000,
    marketCap: 560000000000,
    peRatio: 27.2,
    eps: 20.66,
    dividendYield: 1.25,
    fiftyTwoWeekHigh: 565.16,
    fiftyTwoWeekLow: 410.00,
    beta: 1.00,
    rsi: 59.8,
    macd: { macdLine: 2.10, signalLine: 1.70, histogram: 0.40 },
    sma20: 555.30,
    sma50: 542.10,
    sma200: 501.80,
    lastUpdated: new Date().toISOString()
  },
  QQQ: {
    symbol: 'QQQ',
    name: 'Invesco QQQ Trust (Nasdaq-100)',
    sector: 'ETF',
    industry: 'Tech Index Fund',
    price: 485.60,
    change: 5.20,
    changePercent: 1.08,
    open: 481.30,
    high: 487.20,
    low: 480.90,
    prevClose: 480.40,
    volume: 38000000,
    avgVolume: 42000000,
    marketCap: 285000000000,
    peRatio: 31.4,
    eps: 15.46,
    dividendYield: 0.58,
    fiftyTwoWeekHigh: 503.52,
    fiftyTwoWeekLow: 350.10,
    beta: 1.18,
    rsi: 58.4,
    macd: { macdLine: 2.40, signalLine: 1.90, histogram: 0.50 },
    sma20: 480.10,
    sma50: 468.20,
    sma200: 428.50,
    lastUpdated: new Date().toISOString()
  }
};

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    title: 'NVIDIA Accelerates Next-Gen Blackwell Chip Shipments Amid Skyrocketing Enterprise AI Demand',
    source: 'Bloomberg Technology',
    timeAgo: '18m ago',
    url: 'https://finance.yahoo.com',
    sentiment: 'bullish',
    summary: 'Cloud service giants ramp up capital expenditure budgets for Q3/Q4, solidifying NVIDIA\'s market dominance in data center GPUs and expanding server margins.',
    relatedSymbols: ['NVDA', 'MSFT', 'AMZN', 'GOOGL'],
    impactScore: 9
  },
  {
    id: 'n2',
    title: 'Federal Reserve Signals Potential Rate Cut as Inflation Moderates Toward 2% Target',
    source: 'The Wall Street Journal',
    timeAgo: '42m ago',
    url: 'https://wsj.com',
    sentiment: 'bullish',
    summary: 'Chair Jerome Powell noted labor market cooling, boosting optimism across growth equities, technology indexes, and high-beta momentum stocks.',
    relatedSymbols: ['SPY', 'QQQ', 'AAPL', 'MSFT'],
    impactScore: 8
  },
  {
    id: 'n3',
    title: 'Tesla Faces Margin Compression from European Electric Vehicle Tariff Uncertainty',
    source: 'Reuters Business',
    timeAgo: '2h ago',
    url: 'https://reuters.com',
    sentiment: 'bearish',
    summary: 'Automotive gross margins come under scrutiny as competitors launch discounted EV models across Asian and European markets.',
    relatedSymbols: ['TSLA'],
    impactScore: 7
  },
  {
    id: 'n4',
    title: 'Advanced Micro Devices (AMD) Launches MI350 Series AI Accelerator to Challenge Tech Dominance',
    source: 'CNBC Tech',
    timeAgo: '3h ago',
    url: 'https://cnbc.com',
    sentiment: 'bullish',
    summary: 'AMD unveils memory-rich architecture targeting hyper-scalers with aggressive pricing, driving analyst upgrades.',
    relatedSymbols: ['AMD', 'NVDA'],
    impactScore: 8
  },
  {
    id: 'n5',
    title: 'Apple Intelligence Beta Rollout Drives Supercycle iPhone Replacement Expectations',
    source: 'Financial Times',
    timeAgo: '5h ago',
    url: 'https://ft.com',
    sentiment: 'neutral',
    summary: 'Early developer feedback highlights smooth local machine learning performance, though mainland China compliance timeline remains uncertain.',
    relatedSymbols: ['AAPL'],
    impactScore: 6
  }
];

export const DEFAULT_RISK_PROFILES: RiskProfile[] = [
  {
    id: 'conservative',
    name: 'Conservative Capital Preservation',
    level: 'Conservative',
    targetReturnPct: 7,
    maxDrawdownTolerancePct: 8,
    volatilityThresholdPct: 1.2,
    sectorsOfPreference: ['Utilities', 'Healthcare', 'Consumer Staples', 'ETF'],
    avoidSectors: ['Crypto', 'Speculative Tech'],
    maxSinglePositionPct: 10,
    alertsEnabled: true
  },
  {
    id: 'moderate',
    name: 'Balanced Growth & Stability',
    level: 'Moderate',
    targetReturnPct: 12,
    maxDrawdownTolerancePct: 15,
    volatilityThresholdPct: 2.2,
    sectorsOfPreference: ['Technology', 'Healthcare', 'Financials', 'ETF'],
    avoidSectors: [],
    maxSinglePositionPct: 18,
    alertsEnabled: true
  },
  {
    id: 'growth',
    name: 'Aggressive Capital Growth',
    level: 'Growth',
    targetReturnPct: 20,
    maxDrawdownTolerancePct: 25,
    volatilityThresholdPct: 3.5,
    sectorsOfPreference: ['Technology', 'Semiconductors', 'Consumer Cyclical'],
    avoidSectors: [],
    maxSinglePositionPct: 25,
    alertsEnabled: true
  },
  {
    id: 'speculative',
    name: 'High Alpha / Momentum Speculator',
    level: 'Speculative',
    targetReturnPct: 35,
    maxDrawdownTolerancePct: 40,
    volatilityThresholdPct: 5.0,
    sectorsOfPreference: ['Semiconductors', 'Biotech', 'Crypto'],
    avoidSectors: [],
    maxSinglePositionPct: 35,
    alertsEnabled: true
  }
];

/**
 * Generates realistic historical price series with volume and technical indicators
 */
export function generateStockHistory(symbol: string, range: string): PricePoint[] {
  const stock = INITIAL_STOCKS[symbol] || INITIAL_STOCKS['NVDA'];
  const basePrice = stock.price;
  
  let pointsCount = 30;
  let timeIncrementMs = 24 * 60 * 60 * 1000; // 1 day
  let volatility = 0.02; // 2% daily volatility
  let drift = 0.0005;

  switch (range) {
    case '1D':
      pointsCount = 39; // 39 x 10min slots in 6.5 hour trading day
      timeIncrementMs = 10 * 60 * 1000;
      volatility = 0.004;
      break;
    case '1W':
      pointsCount = 35; // 5 trading days x 7 bars
      timeIncrementMs = 2 * 60 * 60 * 1000;
      volatility = 0.01;
      break;
    case '1M':
      pointsCount = 30;
      timeIncrementMs = 24 * 60 * 60 * 1000;
      volatility = 0.018;
      break;
    case '6M':
      pointsCount = 120;
      timeIncrementMs = 24 * 60 * 60 * 1000;
      volatility = 0.022;
      break;
    case '1Y':
      pointsCount = 250;
      timeIncrementMs = 24 * 60 * 60 * 1000;
      volatility = 0.025;
      break;
    case '5Y':
      pointsCount = 260; // 52 weeks x 5 years
      timeIncrementMs = 7 * 24 * 60 * 1000;
      volatility = 0.04;
      drift = 0.002;
      break;
  }

  const result: PricePoint[] = [];
  const now = Date.now();
  let currentPrice = basePrice * Math.pow(1 - drift, pointsCount);

  // Generate historical prices backward to align current day at basePrice
  const rawPrices: number[] = [];
  for (let i = pointsCount - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * timeIncrementMs);
    // Pseudo random walk with seed stability per symbol
    const seed = (symbol.charCodeAt(0) + i * 17) % 100 / 100;
    const changeFactor = 1 + (seed - 0.48) * volatility + drift;
    currentPrice = Math.max(1, currentPrice * changeFactor);
    if (i === 0) currentPrice = basePrice; // Ensure current matches live price exactly
    rawPrices.push(currentPrice);
  }

  // Build full candles with technical indicators
  for (let i = 0; i < rawPrices.length; i++) {
    const price = rawPrices[i];
    const timestamp = new Date(now - (rawPrices.length - 1 - i) * timeIncrementMs);
    
    const noise = ((i * 13) % 20) / 1000;
    const open = i > 0 ? rawPrices[i - 1] : price * (1 - noise);
    const high = Math.max(open, price) * (1 + Math.abs(noise));
    const low = Math.min(open, price) * (1 - Math.abs(noise));
    const close = price;
    const volume = Math.floor(stock.avgVolume * (0.7 + (i % 5) * 0.15));

    // Simple Moving Averages
    let sma20Sum = 0;
    let sma20Count = 0;
    for (let j = Math.max(0, i - 19); j <= i; j++) {
      sma20Sum += rawPrices[j];
      sma20Count++;
    }
    const sma20 = Math.round((sma20Sum / sma20Count) * 100) / 100;

    let sma50Sum = 0;
    let sma50Count = 0;
    for (let j = Math.max(0, i - 49); j <= i; j++) {
      sma50Sum += rawPrices[j];
      sma50Count++;
    }
    const sma50 = Math.round((sma50Sum / sma50Count) * 100) / 100;

    // RSI calculation approximation
    let gains = 0;
    let losses = 0;
    const rsiWindow = Math.min(14, i + 1);
    for (let k = Math.max(1, i - rsiWindow + 1); k <= i; k++) {
      const diff = rawPrices[k] - rawPrices[k - 1];
      if (diff >= 0) gains += diff;
      else losses += Math.abs(diff);
    }
    const avgGain = gains / rsiWindow || 0.001;
    const avgLoss = losses / rsiWindow || 0.001;
    const rs = avgGain / avgLoss;
    const rsi = Math.round((100 - (100 / (1 + rs))) * 10) / 10;

    // Bollinger Bands
    const bbStdDev = Math.sqrt(
      rawPrices.slice(Math.max(0, i - 19), i + 1)
        .reduce((acc, val) => acc + Math.pow(val - sma20, 2), 0) / Math.max(1, sma20Count)
    );
    const upperBB = Math.round((sma20 + 2 * bbStdDev) * 100) / 100;
    const lowerBB = Math.round((sma20 - 2 * bbStdDev) * 100) / 100;

    const dateStr = range === '1D'
      ? timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : timestamp.toLocaleDateString([], { month: 'short', day: 'numeric' });

    result.push({
      timestamp: timestamp.toISOString(),
      date: dateStr,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
      rsi,
      sma20,
      sma50,
      upperBB,
      lowerBB
    });
  }

  return result;
}

export function generateInitialAlerts(): AlertTrigger[] {
  return [
    {
      id: 'a1',
      symbol: 'TSLA',
      type: 'rsi_overbought',
      threshold: 70,
      triggered: true,
      triggeredAt: '12m ago',
      message: 'TSLA RSI reached 71.8 (Overbought). Trend exhaustion risk identified.',
      severity: 'warning',
      recommendation: 'Consider tightening stop-loss orders or taking partial profit based on your risk profile.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'a2',
      symbol: 'AMD',
      type: 'rsi_oversold',
      threshold: 30,
      triggered: true,
      triggeredAt: '45m ago',
      message: 'AMD RSI dropped to 28.5 (Oversold territory). Potential mean-reversion buy setup.',
      severity: 'info',
      recommendation: 'Monitor volume confirmation for a bullish reversal candle.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'a3',
      symbol: 'NVDA',
      type: 'price_above',
      threshold: 125.00,
      triggered: true,
      triggeredAt: '2h ago',
      message: 'NVDA crossed above major resistance at $125.00 on high relative volume.',
      severity: 'info',
      recommendation: 'Bullish breakout confirmed above 20-day SMA ($124.10).',
      createdAt: new Date().toISOString()
    }
  ];
}
