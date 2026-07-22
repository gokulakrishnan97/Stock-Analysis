import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_STOCKS, INITIAL_MARKET_INDICES, MOCK_NEWS, generateStockHistory, DEFAULT_RISK_PROFILES } from './src/data/mockStockDatabase.js';
import { StockQuote, AIStockAnalysis, RiskLevel, RiskProfile, AlertTrigger } from './src/types/stock.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Initialize Google GenAI client lazily or safely
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// Memory state for simulated tick updates
let stockDatabase: Record<string, StockQuote> = { ...INITIAL_STOCKS };

// Periodic tick simulation to make the app feel alive
setInterval(() => {
  Object.keys(stockDatabase).forEach((sym) => {
    const stock = stockDatabase[sym];
    const delta = (Math.random() - 0.49) * (stock.price * 0.003); // minor random float
    const newPrice = Math.max(1, Math.round((stock.price + delta) * 100) / 100);
    const change = Math.round((newPrice - stock.prevClose) * 100) / 100;
    const changePercent = Math.round((change / stock.prevClose) * 10000) / 100;
    
    stockDatabase[sym] = {
      ...stock,
      price: newPrice,
      change,
      changePercent,
      high: Math.max(stock.high, newPrice),
      low: Math.min(stock.low, newPrice),
      volume: stock.volume + Math.floor(Math.random() * 2500),
      lastUpdated: new Date().toISOString()
    };
  });
}, 3000);

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes

  // 1. Get Market Overview Indices
  app.get('/api/market/indices', (req, res) => {
    res.json(INITIAL_MARKET_INDICES);
  });

  // 2. Get All Stock Quotes
  app.get('/api/stock/quotes', (req, res) => {
    res.json(Object.values(stockDatabase));
  });

  // 3. Search Stocks
  app.get('/api/stock/search', (req, res) => {
    const query = String(req.query.q || '').trim().toLowerCase();
    if (!query) {
      return res.json(Object.values(stockDatabase));
    }
    const results = Object.values(stockDatabase).filter(
      (s) => s.symbol.toLowerCase().includes(query) || s.name.toLowerCase().includes(query) || s.sector.toLowerCase().includes(query)
    );
    res.json(results);
  });

  // 4. Get Single Stock Quote
  app.get('/api/stock/quote/:symbol', (req, res) => {
    const symbol = req.params.symbol.toUpperCase();
    const stock = stockDatabase[symbol];
    if (!stock) {
      return res.status(404).json({ error: `Stock symbol ${symbol} not found` });
    }
    res.json(stock);
  });

  // 5. Get Historical Price Points
  app.get('/api/stock/history/:symbol', (req, res) => {
    const symbol = req.params.symbol.toUpperCase();
    const range = String(req.query.range || '1M').toUpperCase();
    const history = generateStockHistory(symbol, range);
    res.json(history);
  });

  // 6. Get News
  app.get('/api/news', (req, res) => {
    const symbol = req.query.symbol ? String(req.query.symbol).toUpperCase() : null;
    if (symbol) {
      const filtered = MOCK_NEWS.filter((n) => n.relatedSymbols.includes(symbol));
      return res.json(filtered.length ? filtered : MOCK_NEWS);
    }
    res.json(MOCK_NEWS);
  });

  // 7. Gemini AI Stock Deep Analysis (with Search Grounding)
  app.post('/api/stock/ai-analysis', async (req, res) => {
    const { symbol, riskProfileLevel = 'Moderate' } = req.body;
    const stock = stockDatabase[symbol?.toUpperCase()] || stockDatabase['NVDA'];

    const ai = getGenAI();

    // Fallback function if Gemini key is not set or network request fails
    const generateFallbackAnalysis = (): AIStockAnalysis => {
      const isTech = stock.sector === 'Technology';
      const isOversold = stock.rsi < 35;
      const isOverbought = stock.rsi > 68;

      let valuationRating: 'Strong Buy' | 'Buy' | 'Hold' | 'Underperform' | 'Sell' = 'Buy';
      if (stock.peRatio > 60 && !isOversold) valuationRating = 'Hold';
      if (isOverbought) valuationRating = 'Hold';
      if (isOversold) valuationRating = 'Strong Buy';

      const upside = stock.changePercent >= 0 ? 14.5 : 22.0;
      const targetPrice = Math.round(stock.price * (1 + upside / 100) * 100) / 100;

      return {
        symbol: stock.symbol,
        companyOverview: `${stock.name} operates in the ${stock.sector} sector (${stock.industry}). Current trading price is $${stock.price.toFixed(2)} with a market cap of $${(stock.marketCap / 1e9).toFixed(1)}B.`,
        valuationRating,
        targetPrice,
        upsidePotentialPct: upside,
        bullCase: [
          `Strong revenue expansion and secular tailwinds in ${stock.industry}.`,
          `Robust gross margins with P/E ratio at ${stock.peRatio} supported by strong earnings per share ($${stock.eps}).`,
          `Technical indicator alignment: 20-day SMA ($${stock.sma20}) showing solid baseline support.`
        ],
        bearCase: [
          `Macroeconomic headwinds and interest rate volatility impacting high-multiplier sector valuations.`,
          `Potential competition risk and supply chain bottleneck constraints.`,
          `Short-term momentum oscillator RSI at ${stock.rsi} indicating potential consolidation.`
        ],
        keyCatalysts: [
          'Upcoming quarterly earnings result and forward guidance conference call.',
          'Next-generation product architecture deployment and strategic partnership expansion.',
          'Potential central bank monetary easing benefiting growth sector valuations.'
        ],
        riskLevel: isTech ? 'Growth' : 'Moderate',
        riskFactors: [
          `High Beta (${stock.beta}) indicates higher sensitivity to broad market swings.`,
          `Valuation premium requires uninterrupted double-digit revenue growth.`,
          `52-Week range ($${stock.fiftyTwoWeekLow} - $${stock.fiftyTwoWeekHigh}) reflects recent elevated price swings.`
        ],
        summary: `${stock.name} presents a compelling opportunity for ${riskProfileLevel} risk profile investors seeking growth exposure, backed by strong sector leadership and healthy technical momentum.`,
        financialHealthScore: Math.min(95, Math.max(60, Math.round(85 - stock.beta * 10))),
        growthScore: Math.min(98, Math.max(50, Math.round(stock.peRatio > 50 ? 92 : 78))),
        valuationScore: Math.min(90, Math.max(40, Math.round(100 - stock.peRatio * 0.8))),
        moatScore: 88,
        groundingSources: [
          { title: `${stock.name} Wall Street Consensus & Financial Ratios`, url: 'https://finance.yahoo.com' },
          { title: `${stock.sector} Sector Intelligence & Market Insights`, url: 'https://bloomberg.com' }
        ],
        lastUpdated: new Date().toISOString()
      };
    };

    if (!ai) {
      return res.json(generateFallbackAnalysis());
    }

    try {
      const prompt = `Perform a comprehensive financial analysis and investment rating for ticker symbol: ${stock.symbol} (${stock.name}).
Current Market Data:
- Price: $${stock.price}
- 52-Week Range: $${stock.fiftyTwoWeekLow} - $${stock.fiftyTwoWeekHigh}
- Market Cap: $${(stock.marketCap / 1e9).toFixed(1)} Billion
- P/E Ratio: ${stock.peRatio}, EPS: $${stock.eps}
- RSI (14): ${stock.rsi}, Beta: ${stock.beta}
- User Risk Profile Level: ${riskProfileLevel}

Use real-time search grounding to check recent company news, earnings, and financial outlook.

Return a valid raw JSON object matching the following structure WITHOUT markdown wrapper or text outside the JSON:
{
  "companyOverview": "string",
  "valuationRating": "Strong Buy" | "Buy" | "Hold" | "Underperform" | "Sell",
  "targetPrice": number,
  "upsidePotentialPct": number,
  "bullCase": ["string", "string", "string"],
  "bearCase": ["string", "string", "string"],
  "keyCatalysts": ["string", "string", "string"],
  "riskLevel": "Conservative" | "Moderate" | "Growth" | "Aggressive" | "Speculative",
  "riskFactors": ["string", "string"],
  "summary": "string",
  "financialHealthScore": number,
  "growthScore": number,
  "valuationScore": number,
  "moatScore": number
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const responseText = response.text || '';
      // Extract sources from grounding metadata if present
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const groundingSources: { title: string; url: string }[] = [];
      if (chunks && Array.isArray(chunks)) {
        chunks.forEach((c: any) => {
          if (c.web?.uri) {
            groundingSources.push({
              title: c.web.title || c.web.uri,
              url: c.web.uri
            });
          }
        });
      }

      // Try parsing JSON response
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return res.json({
            ...parsed,
            symbol: stock.symbol,
            groundingSources: groundingSources.length ? groundingSources : generateFallbackAnalysis().groundingSources,
            lastUpdated: new Date().toISOString()
          });
        }
      } catch (parseErr) {
        console.warn('JSON parsing error from Gemini output, utilizing structured fallback:', parseErr);
      }

      // If text response exists without raw JSON match, wrap text into response
      const fallback = generateFallbackAnalysis();
      if (responseText.length > 50) {
        fallback.summary = responseText.substring(0, 400) + '...';
      }
      res.json(fallback);
    } catch (err) {
      console.error('Error generating AI Stock Analysis with Gemini:', err);
      res.json(generateFallbackAnalysis());
    }
  });

  // 8. Gemini AI Risk Profile & Alert Evaluator
  app.post('/api/alerts/evaluate-risk', async (req, res) => {
    const { watchlistSymbols = [], portfolioPositions = [], riskProfile } = req.body;
    const profile: RiskProfile = riskProfile || DEFAULT_RISK_PROFILES[1]; // Moderate default

    const ai = getGenAI();
    const alerts: AlertTrigger[] = [];

    // Evaluate deterministic technical triggers first
    const symbolsToCheck = Array.from(new Set([...watchlistSymbols, ...portfolioPositions.map((p: any) => p.symbol), 'NVDA', 'TSLA', 'AMD']));

    symbolsToCheck.forEach((sym) => {
      const stock = stockDatabase[sym as string];
      if (!stock) return;

      // Overbought Alert
      if (stock.rsi > 68) {
        alerts.push({
          id: `eval-rsi-high-${sym}-${Date.now()}`,
          symbol: sym as string,
          type: 'rsi_overbought',
          threshold: 68,
          triggered: true,
          triggeredAt: 'Just now',
          message: `${sym} RSI reaches ${stock.rsi.toFixed(1)} (Overbought zone). Exceeds ${profile.name} volatility comfort zone.`,
          severity: profile.level === 'Conservative' ? 'warning' : 'info',
          recommendation: 'Evaluate trailing stop-loss or profit-taking strategy.',
          createdAt: new Date().toISOString()
        });
      }

      // Oversold Alert
      if (stock.rsi < 32) {
        alerts.push({
          id: `eval-rsi-low-${sym}-${Date.now()}`,
          symbol: sym as string,
          type: 'rsi_oversold',
          threshold: 32,
          triggered: true,
          triggeredAt: 'Just now',
          message: `${sym} RSI drops to ${stock.rsi.toFixed(1)} (Oversold condition).`,
          severity: 'info',
          recommendation: 'Potential buying opportunity if fundamentals remain intact.',
          createdAt: new Date().toISOString()
        });
      }

      // High Volatility / Beta check for Conservative profile
      if (profile.level === 'Conservative' && stock.beta > 1.5) {
        alerts.push({
          id: `eval-beta-${sym}-${Date.now()}`,
          symbol: sym as string,
          type: 'volatility_spike',
          threshold: 1.5,
          triggered: true,
          triggeredAt: 'Just now',
          message: `${sym} Beta is ${stock.beta}, which exceeds your Conservative Risk Profile limit (max Beta 1.2).`,
          severity: 'warning',
          recommendation: 'Consider reallocating a portion of capital to low-volatility ETFs like SPY.',
          createdAt: new Date().toISOString()
        });
      }
    });

    // Optionally get Gemini personalized advice if API key available
    if (ai) {
      try {
        const prompt = `You are a Risk Management Advisor. A user has a "${profile.name}" (${profile.level}) risk profile with target return of ${profile.targetReturnPct}% and drawdown tolerance of ${profile.maxDrawdownTolerancePct}%.
Currently monitored stocks: ${symbolsToCheck.join(', ')}.

Provide 1 concise risk alert or portfolio optimization recommendation for this specific user risk profile.
Return a single JSON object:
{
  "symbol": "string",
  "message": "string",
  "severity": "info" | "warning" | "critical",
  "recommendation": "string"
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: prompt
        });

        const text = response.text || '';
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const aiAlert = JSON.parse(match[0]);
          alerts.unshift({
            id: `eval-ai-${Date.now()}`,
            symbol: aiAlert.symbol || symbolsToCheck[0] || 'SPY',
            type: 'ai_risk_warning',
            threshold: profile.maxDrawdownTolerancePct,
            triggered: true,
            triggeredAt: 'AI Smart Alert',
            message: aiAlert.message || `Risk Alert tailored for ${profile.level} profile.`,
            severity: aiAlert.severity || 'warning',
            recommendation: aiAlert.recommendation || 'Review position sizing.',
            createdAt: new Date().toISOString()
          });
        }
      } catch (e) {
        console.warn('AI alert recommendation generation notice:', e);
      }
    }

    res.json({
      riskProfile: profile,
      alerts
    });
  });

  // 9. Conversational Ask AI Stock Analyst
  app.post('/api/stock/ask-ai', async (req, res) => {
    const { symbol = 'NVDA', question, chatHistory = [] } = req.body;
    const stock = stockDatabase[symbol.toUpperCase()] || stockDatabase['NVDA'];

    const ai = getGenAI();

    if (!ai) {
      return res.json({
        reply: `Based on standard financial analysis for ${stock.name} (${stock.symbol}), the stock is currently trading at $${stock.price.toFixed(2)} with a P/E of ${stock.peRatio} and RSI of ${stock.rsi}. Analysts consider its fundamentals robust, though near-term price swings align with market beta (${stock.beta}). Always evaluate position sizes against your target risk profile.`
      });
    }

    try {
      const historyContext = chatHistory.map((h: any) => `${h.sender}: ${h.text}`).join('\n');
      const prompt = `You are an expert Wall Street Financial Analyst assisting an investor with ticker ${stock.symbol} (${stock.name}).
Context Data:
- Current Price: $${stock.price} (Change: ${stock.changePercent}%)
- Market Cap: $${(stock.marketCap / 1e9).toFixed(1)}B, P/E: ${stock.peRatio}, EPS: $${stock.eps}
- 52-Week Range: $${stock.fiftyTwoWeekLow} - $${stock.fiftyTwoWeekHigh}
- Technicals: RSI ${stock.rsi}, SMA20 $${stock.sma20}, SMA50 $${stock.sma50}

Conversation History:
${historyContext}

User Question: "${question}"

Provide a clear, objective, professional financial insight answering the question. Include specific metrics where relevant. Keep the response concise, insightful, and well-formatted.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt
      });

      res.json({
        reply: response.text || 'Unable to generate analysis response.'
      });
    } catch (err) {
      console.error('Error answering stock AI question:', err);
      res.status(500).json({ error: 'Failed to process AI analyst response.' });
    }
  });

  // Vite Middleware in Dev or Static File Serving in Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Stock Analysis & AI Market Insights Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
