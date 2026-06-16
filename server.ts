import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy Initialize Gemini Client to prevent crash when deployed or if key is not configured yet
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required to perform AI deep analysis.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Major high-volume coins to scan (Binance Spot Symbols)
const TARGET_SYMBOLS = [
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "DOGEUSDT",
  "ADAUSDT",
  "LINKUSDT",
  "BNBUSDT",
  "TRXUSDT",
  "SUIUSDT",
  "LTCUSDT",
  "AVAXUSDT",
  "NEARUSDT",
  "DOTUSDT",
  "AAVEUSDT",
  "XLMUSDT",
  "BCHUSDT",
  "WLDUSDT",
  "ARKMUSDT",
  "ZECUSDT"
];

// Memory cached market scan data (refresh every 30 seconds to prevent rate limits)
let cachedMarkets: any[] = [];
let lastCacheTime = 0;
const CACHE_DURATION_MS = 25000; // 25 seconds

// Helper to calculate exact RSI-14 from closing prices
function calculateRSI(closes: number[]): number {
  if (closes.length < 15) return 50; // default to neutral if insufficient data

  const changes: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    changes.push(closes[i] - closes[i - 1]);
  }

  let gains = 0;
  let losses = 0;

  // First 14 changes
  for (let i = 0; i < 14; i++) {
    const change = changes[i];
    if (change > 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / 14;
  let avgLoss = losses / 14;

  // Smoothing
  for (let i = 14; i < changes.length; i++) {
    const change = changes[i];
    const currentGain = change > 0 ? change : 0;
    const currentLoss = change < 0 ? -change : 0;

    avgGain = (avgGain * 13 + currentGain) / 14;
    avgLoss = (avgLoss * 13 + currentLoss) / 14;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));
  return parseFloat(rsi.toFixed(2));
}

// REST route to get real-time market data & custom calculated indicators
app.get("/api/markets", async (req, res) => {
  const now = Date.now();
  if (cachedMarkets.length > 0 && (now - lastCacheTime < CACHE_DURATION_MS)) {
    return res.json({ markets: cachedMarkets, cached: true });
  }

  try {
    // 1. Fetch 24h tickers to get general volume, price, and price changes from Perpetual Futures
    const tickersResponse = await fetch("https://fapi.binance.com/fapi/v1/ticker/24hr");
    if (!tickersResponse.ok) {
      throw new Error("Failed to fetch general futures tickers.");
    }
    const allTickers: any[] = await tickersResponse.json();
    const tickerMap = new Map<string, any>();
    allTickers.forEach(t => {
      if (TARGET_SYMBOLS.includes(t.symbol)) {
        tickerMap.set(t.symbol, t);
      }
    });

    // 2. Fetch recent Klines (Candlesticks) in parallel for each coin to compute RSI and historical price structure
    // We fetch last 35 hourly candles from perpetual futures
    const coinPromises = TARGET_SYMBOLS.map(async (symbol) => {
      try {
        const klineUrl = `https://fapi.binance.com/fapi/v1/klines?symbol=${symbol}&interval=1h&limit=35`;
        const kliesResponse = await fetch(klineUrl);
        if (!kliesResponse.ok) return null;
        const klines: any[][] = await kliesResponse.json();

        // Parse closes and volumes
        const closes = klines.map(k => parseFloat(k[4]));
        const volumes = klines.map(k => parseFloat(k[5]));
        
        // Calculate current RSI-14
        const rsi = calculateRSI(closes);

        // Calculate Volume Spike ratio (Comparing the most recent candle's volume against the average of the last 20 candles)
        const recentVolumes = volumes.slice(-20);
        const avgVolume = recentVolumes.reduce((sum, v) => sum + v, 0) / recentVolumes.length;
        const currentVolume = volumes[volumes.length - 1];
        const volumeRatio = avgVolume > 0 ? parseFloat((currentVolume / avgVolume).toFixed(2)) : 1.0;

        const ticker = tickerMap.get(symbol) || {};
        const price = parseFloat(ticker.lastPrice) || (closes.length > 0 ? closes[closes.length - 1] : 0);
        const change24h = parseFloat(ticker.priceChangePercent) || 0;
        const high24h = parseFloat(ticker.highPrice) || price;
        const low24h = parseFloat(ticker.lowPrice) || price;
        const volume24h = parseFloat(ticker.volume) || 0;

        let rsiStatus: 'Overbought' | 'Oversold' | 'Neutral' = 'Neutral';
        if (rsi >= 70) {
          rsiStatus = 'Overbought';
        } else if (rsi <= 30) {
          rsiStatus = 'Oversold';
        }

        return {
          symbol,
          price,
          change24h,
          high24h,
          low24h,
          volume24h,
          rsi,
          rsiStatus,
          volumeRatio,
          closes: closes.slice(-15) // Keep last 15 closes for chart preview sparklines
        };
      } catch (err) {
        console.error(`Error processing symbol ${symbol}:`, err);
        return null;
      }
    });

    const results = await Promise.all(coinPromises);
    const validMarkets = results.filter(r => r !== null);

    if (validMarkets.length > 0) {
      cachedMarkets = validMarkets;
      lastCacheTime = now;
    }

    res.json({ markets: cacheMarketsCountOrDirect(validMarkets), cached: false });
  } catch (error: any) {
    console.error("Internal API Fetch error:", error);
    // If external fetch fails but cache exists, return cached data
    if (cachedMarkets.length > 0) {
      return res.json({ markets: cachedMarkets, cached: true, note: "Showing cached data due to API error" });
    }
    res.status(500).json({ error: error.message || "Failed to fetch crypto data" });
  }
});

function cacheMarketsCountOrDirect(markets: any[]) {
  return markets;
}

// POST route for Gemini AI-powered deep crypto analysis with social and news sentiment search grounding
app.post("/api/analyze", async (req, res) => {
  const { symbol, price, rsi, volume24h, change24h } = req.body;

  if (!symbol) {
    return res.status(400).json({ error: "Missing cryptocurrency symbol." });
  }

  try {
    const prompt = `Perform a comprehensive cryptocurrency analysis and sentiment research for ${symbol}.
Current Statistics:
- Ticker: ${symbol}
- Current Price: $${price}
- Daily Change: ${change24h}%
- Calculated 14h RSI: ${rsi}
- 24h Volume: ${volume24h}

Requirements:
1. Conduct live web news searches utilizing your integrated tool to summarize current sentiment cues, major rumors, institutional announcements, or recent regulatory updates impacting ${symbol}.
2. Check social sentiment trends (bullish/bearish buzz, community feedback).
3. Evaluate if the current RSI of ${rsi} combined with current news presents an immediate Trend Alert. (Is it a genuine Overbought/Oversold extreme or just standard volatility?).
4. Provide a concrete AI recommendation (Strong Buy, Accumulate, Hold, Reduce, Strong Sell) and an overall risk gauge.
5. Create a breakdown of the specific contributing factors.`;

    // Prompt Gemini with Google Search grounding
    const response = await getGeminiClient().models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { 
              type: Type.STRING, 
              description: "Overall market mood regarding the asset: Bullish, Neutral, or Bearish" 
            },
            sentimentScore: { 
              type: Type.NUMBER, 
              description: "Numeric sentiment score from 0 (maximum negative fear) to 100 (maximum positive greed)" 
            },
            newsSummary: { 
              type: Type.STRING, 
              description: "A summary of recent verified web news, developments, and press articles in the last 48-72 hours." 
            },
            socialSentiment: { 
              type: Type.STRING, 
              description: "Vibe check and buzz status from major online channels, forums, or dev updates." 
            },
            technicalExplanation: { 
              type: Type.STRING, 
              description: "An expert evaluation of the volume spike, RSI indicators, price trend, and volume dynamics." 
            },
            aiSignal: { 
              type: Type.STRING, 
              description: "Direct action call: 'Strong Buy', 'Accumulate', 'Hold', 'Reduce', or 'Strong Sell'" 
            },
            riskLevel: { 
              type: Type.STRING, 
              description: "Current calculated risk level: 'Low', 'Medium', 'High', 'Extreme'" 
            },
            reasoningChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of bullet points detailing critical reasoning behind this analysis."
            }
          },
          required: [
            "sentiment", 
            "sentimentScore", 
            "newsSummary", 
            "socialSentiment", 
            "technicalExplanation", 
            "aiSignal", 
            "riskLevel", 
            "reasoningChecklist"
          ]
        },
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty analysis delivered by Gemini API.");
    }

    const data = JSON.parse(responseText.trim());
    res.json(data);
  } catch (err: any) {
    console.error("Gemini analysis error:", err);
    res.status(500).json({ error: err.message || "Gemini could not complete analysis." });
  }
});

// Serve assets and build output
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is operating smoothly on http://localhost:${PORT}`);
  });
}

export default app;

if (process.env.VERCEL !== "1") {
  startServer();
}
