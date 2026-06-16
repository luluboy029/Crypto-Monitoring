import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Activity, 
  Search, 
  Star, 
  SlidersHorizontal, 
  RefreshCw, 
  Flame, 
  Compass, 
  AlertOctagon, 
  Sliders, 
  Clock,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Bell,
  Cpu,
  Info
} from 'lucide-react';
import { MarketData, CustomAlert } from './types';
import CoinDetailConsole from './components/CoinDetailConsole';
import AlertManager from './components/AlertManager';

interface Toast {
  id: string;
  symbol: string;
  message: string;
  type: string;
}

export default function App() {
  const [markets, setMarkets] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'OVERBOUGHT' | 'OVERSOLD' | 'VOLUME_SPIKE'>('ALL');
  const [selectedCoinSymbol, setSelectedCoinSymbol] = useState<string | null>('BTCUSDT');
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [showWatchlistOnly, setShowWatchlistOnly] = useState<boolean>(false);
  const [alerts, setAlerts] = useState<CustomAlert[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pollCountdown, setPollCountdown] = useState<number>(25);
  const [showUnmatched, setShowUnmatched] = useState<boolean>(true);

  // Load Watchlist and Alerts from localStorage
  useEffect(() => {
    try {
      const storedWatch = localStorage.getItem('crypto_watchlist');
      if (storedWatch) {
        setWatchlist(JSON.parse(storedWatch));
      }

      const storedAlerts = localStorage.getItem('crypto_alerts');
      if (storedAlerts) {
        setAlerts(JSON.parse(storedAlerts));
      } else {
        // Seed default alerts to show the feature off professionally
        const seedAlerts: CustomAlert[] = [
          {
            id: 'seed-1',
            symbol: 'BTCUSDT',
            type: 'RSI_ABOVE',
            value: 70,
            isActive: true,
            isTriggered: false
          },
          {
            id: 'seed-2',
            symbol: 'ETHUSDT',
            type: 'VOLUME_SPIKE',
            value: 1.8,
            isActive: true,
            isTriggered: false
          }
        ];
        setAlerts(seedAlerts);
        localStorage.setItem('crypto_alerts', JSON.stringify(seedAlerts));
      }
    } catch (e) {
      console.error("Failed to parse cached configuration", e);
    }
  }, []);

  // Fetch Markets
  const fetchMarkets = async () => {
    try {
      setError(null);
      const res = await fetch("/api/markets");
      if (!res.ok) {
        throw new Error("API server reported structural gateway error.");
      }
      const data = await res.json();
      setMarkets(data.markets || []);
      
      // Auto check active triggers when new tickers arrive
      if (data.markets && data.markets.length > 0) {
        checkAlerts(data.markets);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to retrieve real-time crypto telemetry.");
    } finally {
      setLoading(false);
      setPollCountdown(25);
    }
  };

  useEffect(() => {
    fetchMarkets();

    // Set polling intervals
    const mainInterval = setInterval(fetchMarkets, 25000);
    const countdownInterval = setInterval(() => {
      setPollCountdown(prev => (prev > 1 ? prev - 1 : 25));
    }, 1000);

    return () => {
      clearInterval(mainInterval);
      clearInterval(countdownInterval);
    };
  }, []);

  // Watchdog alert checking function match
  const checkAlerts = (latestMarkets: MarketData[]) => {
    setAlerts(prevAlerts => {
      let changed = false;
      const updated = prevAlerts.map(alert => {
        if (!alert.isActive || alert.isTriggered) return alert;

        const coin = latestMarkets.find(m => m.symbol === alert.symbol);
        if (!coin) return alert;

        let isTriggered = false;
        let triggeredValue = 0;

        switch (alert.type) {
          case 'PRICE_ABOVE':
            if (coin.price >= alert.value) {
              isTriggered = true;
              triggeredValue = coin.price;
            }
            break;
          case 'PRICE_BELOW':
            if (coin.price <= alert.value) {
              isTriggered = true;
              triggeredValue = coin.price;
            }
            break;
          case 'RSI_ABOVE':
            if (coin.rsi >= alert.value) {
              isTriggered = true;
              triggeredValue = coin.rsi;
            }
            break;
          case 'RSI_BELOW':
            if (coin.rsi <= alert.value) {
              isTriggered = true;
              triggeredValue = coin.rsi;
            }
            break;
          case 'VOLUME_SPIKE':
            if (coin.volumeRatio >= alert.value) {
              isTriggered = true;
              triggeredValue = coin.volumeRatio;
            }
            break;
        }

        if (isTriggered) {
          changed = true;
          const roundedTriggered = triggeredValue.toLocaleString(undefined, { maximumFractionDigits: 2 });
          const text = `${alert.symbol.replace("USDT","")} met your watchdog alert condition of ${alert.type.replace('_',' ')} (${alert.value}). Actual: ${roundedTriggered}`;
          triggerToast(alert.symbol, text, alert.type);
          return {
            ...alert,
            isTriggered: true,
            isActive: false,
            triggeredAt: new Date().toISOString(),
            triggeredValue
          };
        }

        return alert;
      });

      if (changed) {
        localStorage.setItem('crypto_alerts', JSON.stringify(updated));
      }
      return updated;
    });
  };

  // Toast systems
  const triggerToast = (symbol: string, message: string, type: string) => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, symbol, message, type }]);
    // Auto dismiss toast after 6 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 6500);
  };

  // Add Watchdog alerts
  const handleAddAlert = (newAlertData: Omit<CustomAlert, 'id' | 'isTriggered' | 'isActive'>) => {
    const newAlert: CustomAlert = {
      ...newAlertData,
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      isActive: true,
      isTriggered: false
    };

    const updated = [...alerts, newAlert];
    setAlerts(updated);
    localStorage.setItem('crypto_alerts', JSON.stringify(updated));
    triggerToast(newAlert.symbol, `Watchdog monitoring activated for ${newAlert.symbol.replace("USDT","")} thresholds.`, 'watchdog_add');
  };

  const handleToggleAlert = (id: string) => {
    const updated = alerts.map(a => {
      if (a.id === id) {
        const nextState = !a.isActive;
        triggerToast(a.symbol, `Sensor monitor for ${a.symbol.replace("USDT", "")} is now ${nextState ? 'On' : 'Off'}.`, 'watchdog_toggle');
        return { ...a, isActive: nextState };
      }
      return a;
    });
    setAlerts(updated);
    localStorage.setItem('crypto_alerts', JSON.stringify(updated));
  };

  const handleDeleteAlert = (id: string) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    localStorage.setItem('crypto_alerts', JSON.stringify(updated));
  };

  const handleClearHistory = () => {
    const updated = alerts.filter(a => !a.isTriggered);
    setAlerts(updated);
    localStorage.setItem('crypto_alerts', JSON.stringify(updated));
  };

  // Toggle Watchlist
  const handleToggleWatchlist = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent row click behavior
    let updated: string[];
    if (watchlist.includes(symbol)) {
      updated = watchlist.filter(s => s !== symbol);
    } else {
      updated = [...watchlist, symbol];
    }
    setWatchlist(updated);
    localStorage.setItem('crypto_watchlist', JSON.stringify(updated));
  };

  // Filters calculation
  const filteredMarkets = [...markets]
    .filter(item => {
      // Search matching
      const matchesSearch = item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.symbol.replace("USDT", "").toLowerCase().includes(searchQuery.toLowerCase());
      
      // Watchlist matching
      const matchesWatchlist = showWatchlistOnly ? watchlist.includes(item.symbol) : true;

      // Tab matching
      let matchesTab = true;
      if (!showUnmatched) {
        if (activeTab === 'OVERBOUGHT') {
          matchesTab = item.rsi >= 70;
        } else if (activeTab === 'OVERSOLD') {
          matchesTab = item.rsi <= 30;
        } else if (activeTab === 'VOLUME_SPIKE') {
          matchesTab = item.volumeRatio >= 1.5;
        }
      }

      return matchesSearch && matchesWatchlist && matchesTab;
    })
    .sort((a, b) => {
      if (activeTab === 'ALL') return 0;
      
      const aMatches = 
        activeTab === 'OVERBOUGHT' ? a.rsi >= 70 :
        activeTab === 'OVERSOLD' ? a.rsi <= 30 :
        activeTab === 'VOLUME_SPIKE' ? a.volumeRatio >= 1.5 : false;

      const bMatches = 
        activeTab === 'OVERBOUGHT' ? b.rsi >= 70 :
        activeTab === 'OVERSOLD' ? b.rsi <= 30 :
        activeTab === 'VOLUME_SPIKE' ? b.volumeRatio >= 1.5 : false;

      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;

      // Secondary sort for matching items
      if (aMatches && bMatches) {
        if (activeTab === 'OVERBOUGHT') return b.rsi - a.rsi;
        if (activeTab === 'OVERSOLD') return a.rsi - b.rsi;
        if (activeTab === 'VOLUME_SPIKE') return b.volumeRatio - a.volumeRatio;
      }
      return 0;
    });

  const selectedCoinData = markets.find(m => m.symbol === selectedCoinSymbol) || null;

  return (
    <div id="app-workspace-root" className="min-h-screen bg-[#020617] text-slate-300 font-sans selection:bg-blue-500/30 selection:text-blue-200 flex flex-col">
      
      {/* Top Professional Navigation Header - Dense Theme */}
      <header id="app-header-navigation" className="h-12 border-b border-slate-800 flex items-center justify-between px-4 bg-[#0a0f1d] sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-[11px] italic">CΣ</div>
            <span className="font-extrabold tracking-tight text-white text-xs flex items-center gap-1.5">
              CRYPTO·SENSE <span className="text-blue-500">AI</span>
              <span className="text-[7.5px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider font-mono shrink-0">FUTURES PERP</span>
            </span>
          </div>
          <nav className="hidden md:flex gap-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span 
              onClick={() => { setActiveTab('ALL'); setShowWatchlistOnly(false); }} 
              className={`pb-3 mt-1.5 cursor-pointer transition ${activeTab === 'ALL' && !showWatchlistOnly ? 'text-blue-400 border-b-2 border-blue-400' : 'hover:text-slate-300'}`}
            >
              Dashboard
            </span>
            <span 
              onClick={() => { setShowWatchlistOnly(!showWatchlistOnly); }} 
              className={`pb-3 mt-1.5 cursor-pointer transition ${showWatchlistOnly ? 'text-blue-400 border-b-2 border-blue-400' : 'hover:text-slate-300'}`}
            >
              Watchlist ({watchlist.length})
            </span>
            <span 
              onClick={() => { setActiveTab('OVERBOUGHT'); setShowWatchlistOnly(false); }} 
              className={`pb-3 mt-1.5 cursor-pointer transition ${activeTab === 'OVERBOUGHT' ? 'text-blue-400 border-b-2 border-blue-400' : 'hover:text-slate-300'}`}
            >
              Heat: Overbought
            </span>
            <span 
              onClick={() => { setActiveTab('OVERSOLD'); setShowWatchlistOnly(false); }} 
              className={`pb-3 mt-1.5 cursor-pointer transition ${activeTab === 'OVERSOLD' ? 'text-blue-400 border-b-2 border-blue-400' : 'hover:text-slate-300'}`}
            >
              Heat: Oversold
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Fear & Greed Index from High Density description */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded px-2 py-0.5">
            <span className="text-[8px] text-slate-500 font-mono tracking-wider">FEAR & GREED</span>
            <span className="text-[10px] font-bold text-emerald-400">68 (GREED)</span>
          </div>
          {/* API Latency from High Density description */}
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[9px] font-mono text-slate-400">API: 12ms</span>
          </div>
          
          <button 
            onClick={fetchMarkets} 
            className="p-1 text-slate-500 hover:text-white transition shrink-0 bg-slate-900/80 border border-slate-800 rounded cursor-pointer"
            title="Force refresh"
          >
            <RefreshCw className="w-2.5 h-2.5" />
          </button>
        </div>
      </header>

      {/* Main Grid Workspace - Ultra Dense layout */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start" id="market-radar-views">
        
        {/* Left Column: Ticker Scanner Directory (7/12 cols) */}
        <section className="lg:col-span-7 space-y-3 flex flex-col h-full" id="trading-radar-sidebar">
          
          {/* Quick Informative Banner - styled high density */}
          <div className="bg-slate-900/40 border border-slate-800/80 p-2.5 rounded-lg flex items-start gap-2.5 relative overflow-hidden">
            <div className="w-6 h-6 rounded bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                RSI-14 indicators and 24h rolling volume multipliers synchronized live with exchanges. Choose any ticker symbol to inspect real-time depth levels and activate live <strong className="text-blue-400">Gemini Web grounding query</strong> metrics.
              </p>
            </div>
          </div>

          {/* Filters & Control Station - high density slate box */}
          <div className="bg-slate-900/50 border border-slate-800 p-2.5 rounded-lg space-y-3" id="filters-terminal">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 justify-between">
              
              {/* Search Bar */}
              <div className="w-full sm:w-56 relative">
                <Search className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter ticker (e.g. BTC, ETH)..."
                  className="w-full bg-[#020617] border border-slate-800 rounded py-1 pl-7.5 pr-2 text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {/* Show Unmatched Assets Switch */}
                <button
                  onClick={() => setShowUnmatched(!showUnmatched)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
                    showUnmatched 
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' 
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  id="unmatched-filter-toggle"
                  title="When active, keeps non-triggering coins visible but dimmed so you can monitor them simultaneously"
                >
                  <Cpu className="w-3 h-3" />
                  Monitor All ({showUnmatched ? 'On' : 'Off'})
                </button>

                {/* Pin Watchlist filter checkbox */}
                <button
                  onClick={() => setShowWatchlistOnly(!showWatchlistOnly)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
                    showWatchlistOnly 
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' 
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  id="watchlist-filter-toggle"
                >
                  <Star className={`w-3 h-3 ${showWatchlistOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
                  Watchlist ({watchlist.length})
                </button>
              </div>
            </div>

            {/* Quick Segment Triggers tabs - small, highly concentrated */}
            <div className="flex flex-wrap items-center gap-1 bg-[#020617] p-1 rounded border border-slate-850">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`text-[9px] uppercase font-bold tracking-wider px-2 py-1 rounded transition cursor-pointer ${
                  activeTab === 'ALL' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                All Assets ({markets.length})
              </button>

              <button
                onClick={() => setActiveTab('OVERBOUGHT')}
                className={`text-[9px] uppercase font-bold tracking-wider px-2 py-1 rounded transition cursor-pointer ${
                  activeTab === 'OVERBOUGHT' 
                    ? 'bg-rose-955 bg-rose-600/30 text-rose-400 border border-rose-500/30' 
                    : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/10'
                }`}
              >
                Overbought (RSI &ge; 70)
              </button>

              <button
                onClick={() => setActiveTab('OVERSOLD')}
                className={`text-[9px] uppercase font-bold tracking-wider px-2 py-1 rounded transition cursor-pointer ${
                  activeTab === 'OVERSOLD' 
                    ? 'bg-emerald-955 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' 
                    : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/10'
                }`}
              >
                Oversold (RSI &le; 30)
              </button>

              <button
                onClick={() => setActiveTab('VOLUME_SPIKE')}
                className={`text-[9px] uppercase font-bold tracking-wider px-2 py-1 rounded transition relative cursor-pointer ${
                  activeTab === 'VOLUME_SPIKE' 
                    ? 'bg-blue-955 bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                    : 'text-slate-400 hover:text-blue-400 hover:bg-blue-950/20'
                }`}
              >
                Volume Spikes (&ge; 1.5x)
              </button>
            </div>
          </div>

          {/* Master Ticker Scanner Table Board - high density format */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden shadow-sm" id="live-scanner-table-card">
            
            {loading && markets.length === 0 ? (
              <div className="p-12 flex flex-col items-center justify-center space-y-2">
                <div className="w-8 h-8 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin"></div>
                <p className="text-[10px] text-slate-500 font-mono">Synchronizing exchange metrics...</p>
              </div>
            ) : filteredMarkets.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs font-mono">
                {showWatchlistOnly ? "No coins in your watchlist match these filter metrics." : "No market tickers matching current criteria."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse" id="scanner-main-table">
                  <thead>
                    <tr className="bg-[#0a0f1d] border-b border-slate-800 text-[9px] font-mono text-slate-550 text-slate-400 uppercase tracking-widest">
                      <th className="py-2 px-3 w-8">PIN</th>
                      <th className="py-2 px-2.5">SYMBOL</th>
                      <th className="py-2 px-2.5">PRICE</th>
                      <th className="py-2 px-2.5">24H CHANGE</th>
                      <th className="py-2 px-2.5 text-center">RSI (14)</th>
                      <th className="py-2 px-2.5 text-center">VOL SPIKE</th>
                      <th className="py-2 px-3 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredMarkets.map((coin) => {
                      const isWatched = watchlist.includes(coin.symbol);
                      const isSelected = selectedCoinSymbol === coin.symbol;
                      const hasVolSpike = coin.volumeRatio >= 1.5;

                      const matchesTabCriteria = 
                        activeTab === 'ALL' ? true :
                        activeTab === 'OVERBOUGHT' ? coin.rsi >= 70 :
                        activeTab === 'OVERSOLD' ? coin.rsi <= 30 :
                        activeTab === 'VOLUME_SPIKE' ? coin.volumeRatio >= 1.5 : true;

                      // High density themed warning classes
                      let rsiStyle = 'bg-slate-950 text-slate-400 border border-slate-800/80';
                      let rowLeftBorder = 'border-l-0';
                      if (coin.rsi >= 70) {
                        rsiStyle = 'bg-red-950/20 text-red-400 border border-red-900/40 font-bold';
                        rowLeftBorder = 'border-l-2 border-l-red-500';
                      } else if (coin.rsi <= 30) {
                        rsiStyle = 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 font-bold';
                        rowLeftBorder = 'border-l-2 border-l-emerald-500';
                      } else if (isSelected) {
                        rowLeftBorder = 'border-l-2 border-l-blue-500';
                      }

                      return (
                        <tr 
                          key={coin.symbol}
                          onClick={() => setSelectedCoinSymbol(coin.symbol)}
                          className={`hover:bg-slate-900/70 transition-all duration-100 cursor-pointer text-[11px] ${
                            isSelected ? 'bg-blue-950/10' : ''
                          } ${rowLeftBorder} ${
                            !matchesTabCriteria ? 'opacity-35 hover:opacity-95 bg-[#070b16]' : ''
                          }`}
                          id={`row-ticker-${coin.symbol}`}
                        >
                          {/* Favorite Column */}
                          <td className="py-2 px-3">
                            <button
                              onClick={(e) => handleToggleWatchlist(coin.symbol, e)}
                              className="text-slate-600 hover:text-amber-400 transition bg-transparent border-0 cursor-pointer"
                            >
                              <Star className={`w-3.5 h-3.5 ${isWatched ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                          </td>

                          {/* Symbol Column */}
                          <td className="py-2 px-2.5 font-bold text-white">
                            <div className="flex items-center gap-1">
                              <span>{coin.symbol.replace("USDT", "")}</span>
                              <span className="text-[8px] text-slate-500 font-mono">/USDT.P</span>
                            </div>
                          </td>

                          {/* Price Column */}
                          <td className="py-2 px-2.5 font-mono font-medium text-slate-100">
                            ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 })}
                          </td>

                          {/* 24h Change Column */}
                          <td className="py-2 px-2.5 font-mono">
                            <span className={`inline-flex items-center gap-0.5 ${coin.change24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                              {coin.change24h >= 0 ? '↑' : '↓'} {Math.abs(coin.change24h)}%
                            </span>
                          </td>

                          {/* RSI Heat Indicator Column */}
                          <td className="py-2 px-2.5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${rsiStyle}`}>
                                {coin.rsi}
                              </span>
                              
                              <div className="w-10 h-1 bg-slate-950 rounded overflow-hidden hidden sm:block border border-slate-800">
                                <div 
                                  className={`h-full ${
                                    coin.rsi >= 70 ? 'bg-red-500' : coin.rsi <= 30 ? 'bg-emerald-500' : 'bg-slate-600'
                                  }`}
                                  style={{ width: `${Math.min(100, Math.max(0, coin.rsi))}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>

                          {/* Vol Spike Column */}
                          <td className="py-2 px-2.5 font-mono text-[10px] text-center">
                            <span className={hasVolSpike ? "text-blue-400 font-bold bg-blue-950/20 px-1.5 py-0.2 rounded border border-blue-900/30" : "text-slate-400"}>
                              {coin.volumeRatio}x
                            </span>
                          </td>

                          {/* Inspect button Column */}
                          <td className="py-2 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCoinSymbol(coin.symbol);
                              }}
                              className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded transition border cursor-pointer ${
                                isSelected 
                                  ? 'bg-blue-600 text-white border-blue-500' 
                                  : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                              }`}
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: AI Analytical Console & Alerts Setup Widget (5/12 cols) */}
        <section className="lg:col-span-5 space-y-3" id="analytical-control-tower">
          
          {/* Detailed Telemetry Console */}
          <CoinDetailConsole 
            coin={selectedCoinData} 
            onClose={() => setSelectedCoinSymbol(null)} 
          />

          {/* Trigger Alert Setup Board */}
          <AlertManager
            alerts={alerts}
            markets={markets}
            onAddAlert={handleAddAlert}
            onToggleAlert={handleToggleAlert}
            onDeleteAlert={handleDeleteAlert}
            onClearHistory={handleClearHistory}
          />

        </section>

      </main>

      {/* Floating In-App Toast Notification Drawer */}
      <div id="toast-drawer-root" className="fixed bottom-3 right-3 z-50 flex flex-col gap-2 max-w-xs w-full">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="bg-slate-900 border border-slate-750 p-3 rounded-lg shadow-2xl flex items-start gap-2.5 relative overflow-hidden"
              id={`toast-sensor-${toast.id}`}
            >
              <div className="w-6 h-6 rounded bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <Bell className="w-3.5 h-3.5 animate-bounce" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-[10px] font-bold text-white uppercase tracking-tight flex items-center gap-1">
                  🚨 Sentinel Alert <span className="font-mono text-[9px] bg-red-950/40 text-red-400 px-1 rounded">{toast.symbol}</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 leading-normal">{toast.message}</p>
                <div className="mt-1 flex justify-end">
                  <button 
                    onClick={() => setSelectedCoinSymbol(toast.symbol)}
                    className="text-[9px] uppercase font-mono font-bold text-blue-400 hover:text-blue-300 underline bg-transparent border-0 cursor-pointer"
                  >
                    View details
                  </button>
                </div>
              </div>

              {/* Progress dismiss bar */}
              <div className="absolute bottom-0 left-0 h-0.5 bg-blue-500 animate-[shrink_6.5s_linear_forwards] w-full"></div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer System information */}
      <footer className="bg-[#0a0f1d] border-t border-slate-850 h-8 flex items-center justify-between px-4 text-[9px] text-slate-500 font-mono mt-6" id="scanner-metadata-footer">
        <div className="flex gap-4">
          <span>UTC TIME: 12:44:02</span>
          <span>NODE_ID: US-EAST-01</span>
          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> ENGINE_READY</span>
        </div>
        <div className="flex gap-4">
          <span className="text-slate-600">Real-time perpetual futures indicators powered by Binance fapi stream feeds</span>
          <span className="text-slate-600 italic">v2.1.4-STABLE</span>
        </div>
      </footer>

      {/* Inline shrink animation keyframes declaration */}
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>

    </div>
  );
}
