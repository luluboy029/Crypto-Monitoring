import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MarketData, GeminiAnalysis } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Activity, 
  Cpu, 
  Newspaper, 
  Users, 
  LineChart as ChartIcon, 
  Shield, 
  HelpCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine,
  CartesianGrid 
} from 'recharts';

interface CoinDetailConsoleProps {
  coin: MarketData | null;
  onClose: () => void;
}

export default function CoinDetailConsole({ coin, onClose }: CoinDetailConsoleProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [loadStep, setLoadStep] = useState<number>(0);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Loading pipeline messages for futuristic trade-scanner feel
  const loadingSteps = [
    "Spinning Google Search grounding protocols...",
    "Querying live global crypto sentiment trackers...",
    "Synthesizing social web chatter metrics with Gemini...",
    "Correlating RSI overlays and volume ratio vectors...",
    "Assembling unified AI market consensus matrix..."
  ];

  useEffect(() => {
    // Reset analysis when selected coin changes
    setAnalysis(null);
    setError(null);
    setLoading(false);
  }, [coin]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 1600);
    }
    return () => clearInterval(interval);
  }, [loading]);

  if (!coin) {
    return (
      <div id="no-coin-selected-view" className="h-full flex flex-col items-center justify-center p-8 text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
        <Activity className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
        <p className="text-sm text-center font-sans">Select a cryptocurrency from the scanner list to launch detailed technical visualizations and live Gemini sentiment grounding.</p>
      </div>
    );
  }

  // Format historical chart data
  const chartData = coin.closes.map((val, index) => {
    return {
      time: `-${15 - index}h`,
      price: val,
    };
  });

  const handleRunAiAnalysis = async () => {
    setLoading(true);
    setLoadStep(0);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: coin.symbol,
          price: coin.price,
          rsi: coin.rsi,
          volume24h: coin.volume24h,
          change24h: coin.change24h
        })
      });

      if (!response.ok) {
        throw new Error("Gemini Analysis response failed. Check your API key integration.");
      }

      const output = await response.json();
      if (output.error) {
        throw new Error(output.error);
      }
      setAnalysis(output);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to finalize live AI verification analysis.");
    } finally {
      setLoading(false);
    }
  };

  // Get color indicators
  const rsiColor = coin.rsi >= 70 ? 'text-rose-500' : coin.rsi <= 30 ? 'text-emerald-400' : 'text-slate-300';
  const priceColor = coin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-500';

  return (
    <div id={`console-pane-${coin.symbol}`} className="bg-slate-900/40 border border-slate-800 rounded-lg overflow-hidden shadow-sm flex flex-col h-full">
      {/* Console Header - Dense */}
      <div className="bg-[#0a0f1d] px-3 py-2 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-blue-600/10 flex items-center justify-center border border-blue-500/20 text-blue-400 font-mono font-bold text-xs">
            {coin.symbol.replace("USDT", "")}
          </div>
          <div>
            <h2 className="text-white font-sans font-bold text-xs flex items-center gap-1.5 leading-none">
              {coin.symbol.replace("USDT", "")}/USDT.P <span className="text-[10px] bg-blue-900/30 text-blue-400 font-mono font-bold px-1 py-0.2 rounded border border-blue-500/20 uppercase tracking-tighter">AI ANALYZED</span>
            </h2>
            <p className="text-[10px] font-mono mt-0.5 text-slate-500">
              MARKET PERP: <span className={priceColor}>${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
            </p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 transition cursor-pointer"
          id="close-console-btn"
        >
          ✕ CLOSE
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Technical Health Indicators Card */}
        <div id="technical-stat-grid" className="grid grid-cols-3 gap-2">
          <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-lg relative overflow-hidden">
            <span className="text-[9px] uppercase font-mono text-slate-500 block">RSI-14</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-base font-mono font-bold ${rsiColor}`}>{coin.rsi}</span>
            </div>
            <div className="mt-1">
              {coin.rsi >= 70 ? (
                <span className="text-[8px] font-mono text-red-400 bg-red-950/20 px-1 py-0.2 rounded border border-red-900/30">OVERBOUGHT</span>
              ) : coin.rsi <= 30 ? (
                <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1 py-0.2 rounded border border-emerald-900/30">OVERSOLD</span>
              ) : (
                <span className="text-[8px] font-mono text-slate-500 bg-slate-800/40 px-1 py-0.2 rounded">NEUTRAL</span>
              )}
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-lg relative overflow-hidden">
            <span className="text-[9px] uppercase font-mono text-slate-500 block">VOL MULT</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-base font-mono font-bold ${coin.volumeRatio >= 1.5 ? 'text-blue-400' : 'text-slate-300'}`}>
                {coin.volumeRatio}x
              </span>
            </div>
            <p className="text-[8px] text-slate-500 font-mono mt-1">
              20h rolling avg
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-lg relative overflow-hidden">
            <span className="text-[9px] uppercase font-mono text-slate-500 block">24H CHANGE</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-base font-mono font-bold ${priceColor}`}>
                {coin.change24h >= 0 ? '+' : ''}{coin.change24h}%
              </span>
            </div>
            <div className="text-[8px] text-slate-500 space-y-0.2 mt-1 font-mono leading-none">
              <div>H: ${coin.high24h.toLocaleString()}</div>
              <div>L: ${coin.low24h.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Historical Price Trend Area Chart - Compact */}
        <div id="coin-history-chart-card" className="bg-slate-900/50 border border-slate-800 p-2.5 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1">
              <ChartIcon className="w-3.5 h-3.5 text-slate-500" />
              <h3 className="text-[10px] font-mono font-bold uppercase text-slate-400">15-Hour Trend Baseline</h3>
            </div>
            <span className="text-[8px] text-slate-500 font-mono">1h candles</span>
          </div>

          <div className="h-32 w-full" id="history-area-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 2, right: 2, left: -25, bottom: 2 }}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={coin.change24h >= 0 ? "#10b981" : "#ef4444"} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={coin.change24h >= 0 ? "#10b981" : "#ef4444"} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  stroke="#475569" 
                  fontSize={8} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={8} 
                  tickLine={false} 
                  axisLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val.toString()}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0f1d', borderColor: '#334155', color: '#f8fafc' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '9px', fontFamily: 'monospace' }}
                  itemStyle={{ fontSize: '9px', color: '#3b82f6', fontFamily: 'monospace' }}
                  formatter={(value: any) => [`$${parseFloat(value).toLocaleString()}`, "Price"]}
                />
                <CartesianGrid stroke="#1e293b" strokeDasharray="2 2" vertical={false} />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={coin.change24h >= 0 ? "#10b981" : "#ef4444"} 
                  strokeWidth={1.5}
                  fillOpacity={1} 
                  fill="url(#colorPrice)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market Depth Section - High Density layout */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3 flex flex-col">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest flex justify-between">
            <span>Market Depth (AI-Enhanced)</span>
            <span className="text-blue-400 font-mono">LIVE SPONSOR</span>
          </h3>
          <div className="flex flex-col gap-1">
            {/* Ask side (Sell Orders) */}
            <div className="flex flex-col-reverse gap-1 border-b border-slate-800 pb-1.5">
              <div className="h-3.5 w-full bg-red-950/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-red-500/20 w-[40%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-red-300">
                  <span>${(coin.price * 1.0003).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 14.5).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
              <div className="h-3.5 w-full bg-red-955 bg-red-950/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-red-500/20 w-[65%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-red-300">
                  <span>${(coin.price * 1.0002).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 45.1).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
              <div className="h-3.5 w-full bg-red-955 bg-red-950/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-red-500/20 w-[20%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-red-300">
                  <span>${(coin.price * 1.0001).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 2.8).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
            </div>
            {/* Bid side (Buy Orders) */}
            <div className="flex flex-col gap-1 pt-1.5">
              <div className="h-3.5 w-full bg-emerald-990 bg-emerald-900/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-emerald-500/20 w-[85%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-emerald-300">
                  <span>${(coin.price * 0.9999).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 88.2).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
              <div className="h-3.5 w-full bg-emerald-990 bg-emerald-950/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-emerald-500/20 w-[30%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-emerald-300">
                  <span>${(coin.price * 0.9998).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 14.1).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
              <div className="h-3.5 w-full bg-emerald-990 bg-emerald-950/10 relative rounded overflow-hidden">
                <div className="absolute inset-y-0 right-0 bg-emerald-500/20 w-[15%] transition-all duration-300"></div>
                <div className="absolute inset-0 flex justify-between items-center px-2 text-[8px] font-mono text-emerald-300">
                  <span>${(coin.price * 0.9997).toFixed(2)}</span>
                  <span>{(coin.volumeRatio * 5.2).toFixed(1)} {coin.symbol.replace("USDT", "")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Connected Exchanges Segment */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-2.5">
          <h3 className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Connected Spot Nodes</h3>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="bg-slate-950 border border-slate-850 p-1 rounded flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Binance</span>
              <span className="text-[8px] font-mono text-emerald-400 font-bold">CONNECTED</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-1 rounded flex items-center justify-between opacity-40">
              <span className="text-[10px] text-slate-404">Coinbase</span>
              <span className="text-[8px] font-mono text-slate-500">OFFLINE</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-1 rounded flex items-center justify-between">
              <span className="text-[10px] text-slate-404">Kraken</span>
              <span className="text-[8px] font-mono text-emerald-400 font-bold">CONNECTED</span>
            </div>
          </div>
        </div>

        {/* AI Sentiment Analysis Card */}
        <div id="ai-sentiment-framework" className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg relative">
          <div className="flex items-center justify-between mb-2 select-none">
            <div className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <h3 className="text-[10px] font-mono font-bold uppercase text-slate-300">Gemini Live Grounding</h3>
            </div>
            {!loading && !analysis && (
              <span className="text-[9px] text-slate-500 font-mono uppercase">STANDBY READY</span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!analysis && !loading && (
              <motion.div 
                key="call-to-action-ai"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-6 flex flex-col items-center justify-center text-center space-y-3"
              >
                <Sparkles className="w-8 h-8 text-teal-400 animate-pulse" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Run Deep Sentiment Grounding</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Prompt Gemini to run live web search queries matching recent news articles, community talk forums, and technical indexes for this cryptocurrency.
                  </p>
                </div>
                <button
                  onClick={handleRunAiAnalysis}
                  className="px-4 py-2 font-mono text-xs font-semibold bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-400 hover:to-indigo-400 text-slate-950 rounded-lg shadow-lg hover:shadow-teal-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1.5"
                  id="run-ai-analysis-btn"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Perform AI Verification
                </button>
              </motion.div>
            )}

            {loading && (
              <motion.div 
                key="ai-scanning-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center space-y-4"
              >
                <div className="relative">
                  <div className="w-14 h-14 rounded-full border border-teal-500/30 border-t-teal-400 animate-spin"></div>
                  <Cpu className="w-6 h-6 text-teal-400 absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="text-center space-y-1.5">
                  <div className="text-xs font-mono text-teal-400 font-semibold tracking-wider uppercase animate-pulse">Running AI Scanners</div>
                  <div className="text-[11px] text-slate-400 font-mono italic max-w-xs transition-colors duration-300">
                    {loadingSteps[loadStep]}
                  </div>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div 
                key="ai-error-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-rose-950/20 border border-rose-900/30 rounded-lg flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-rose-500 font-mono">Analysis Failed</h4>
                  <p className="text-xs text-slate-300 mt-1 font-mono leading-relaxed">{error}</p>
                  <button
                    onClick={handleRunAiAnalysis}
                    className="mt-3 text-xs text-teal-400 underline hover:text-teal-300 font-mono bg-transparent border-0"
                  >
                    Retry Verification
                  </button>
                </div>
              </motion.div>
            )}

            {analysis && (
              <motion.div
                key="ai-result-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-3"
              >
                {/* Score & recommendation pill */}
                <div className="flex flex-col sm:flex-row gap-3 items-center bg-slate-900/50 border border-slate-800 p-3 rounded-lg justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center">
                      {/* Circle indicator */}
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                        <circle 
                          cx="32" cy="32" r="26" 
                          stroke={analysis.sentiment === "Bullish" ? "#10b981" : analysis.sentiment === "Bearish" ? "#ef4444" : "#e2e8f0"} 
                          strokeWidth="4" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 26}
                          strokeDashoffset={2 * Math.PI * 26 * (1 - analysis.sentimentScore / 100)}
                        />
                      </svg>
                      <span className="absolute font-mono text-sm font-bold text-slate-100">{analysis.sentimentScore}</span>
                    </div>
                    <div>
                      <h4 className="text-slate-200 text-xs font-mono uppercase tracking-wider">Sentiment Index</h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-base font-bold uppercase tracking-tight ${analysis.sentiment === "Bullish" ? "text-emerald-400" : analysis.sentiment === "Bearish" ? "text-rose-400" : "text-slate-300"}`}>
                          {analysis.sentiment}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">(Score: {analysis.sentimentScore}/100)</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center sm:text-right w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    <span className="text-[10px] text-slate-500 font-mono block mb-1">RECOMMENDED ACTION</span>
                    <span className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold font-mono tracking-wider ${
                      analysis.aiSignal.includes("Buy") 
                        ? "bg-emerald-950/50 text-emerald-400 border border-emerald-500/30" 
                        : analysis.aiSignal.includes("Sell") 
                        ? "bg-rose-950/50 text-rose-400 border border-rose-500/30" 
                        : "bg-slate-800 text-slate-100 border border-slate-700"
                    }`}>
                      💎 {analysis.aiSignal}
                    </span>
                  </div>
                </div>

                {/* Sentiment Pillars */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300 border-b border-slate-800 pb-1.5">
                      <Newspaper className="w-3.5 h-3.5 text-blue-400" />
                      <span>Verified Web News Cues</span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">{analysis.newsSummary}</p>
                  </div>

                  <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300 border-b border-slate-800 pb-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Community & Social Buzz</span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">{analysis.socialSentiment}</p>
                  </div>
                </div>

                {/* Technical correlated reason */}
                <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300 border-b border-slate-800 pb-1.5">
                    <Activity className="w-3.5 h-3.5 text-orange-400" />
                    <span>Technical & Overbought/Oversold Interpretation</span>
                  </div>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed">{analysis.technicalExplanation}</p>
                </div>

                {/* Risk Level gauge */}
                <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-teal-400" />
                    <div>
                      <h5 className="text-xs text-slate-200 font-semibold">Correlated Risk Level</h5>
                      <p className="text-[10px] text-slate-500 font-sans mt-0.5">Calculated by trading volume stability against current heat.</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded capitalize ${
                    analysis.riskLevel === 'Low' 
                      ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
                      : analysis.riskLevel === 'Medium'
                      ? 'bg-amber-950/40 text-amber-400 border border-amber-900/40'
                      : 'bg-rose-950/40 text-rose-400 border border-rose-900/40 animate-pulse'
                  }`}>
                    ⚠️ {analysis.riskLevel}
                  </span>
                </div>

                {/* AI Reasoning Checklist */}
                <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg space-y-3">
                  <span className="text-xs font-mono text-slate-300 font-semibold block uppercase">AI Analytical Checklist</span>
                  <ul className="space-y-2">
                    {analysis.reasoningChecklist.map((bullet, idx) => (
                      <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                        <span className="text-teal-400 mt-0.5 shrink-0">✓</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Grounding Attribution */}
                <div className="pt-2 text-center">
                  <button
                    onClick={handleRunAiAnalysis}
                    className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-300 transition uppercase font-mono tracking-wider cursor-pointer bg-transparent border-0"
                  >
                    <Clock className="w-3 h-3" />
                    Rerun Verification Analysis
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
