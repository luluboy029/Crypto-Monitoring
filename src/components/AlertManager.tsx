import React, { useState } from 'react';
import { CustomAlert, MarketData } from '../types';
import { 
  Bell, 
  Plus, 
  Trash2, 
  Play, 
  Pause, 
  CheckCircle, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface AlertManagerProps {
  alerts: CustomAlert[];
  markets: MarketData[];
  onAddAlert: (newAlert: Omit<CustomAlert, 'id' | 'isTriggered' | 'isActive'>) => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onClearHistory: () => void;
}

export default function AlertManager({ 
  alerts, 
  markets, 
  onAddAlert, 
  onToggleAlert, 
  onDeleteAlert, 
  onClearHistory 
}: AlertManagerProps) {
  const [symbol, setSymbol] = useState<string>('BTCUSDT');
  const [type, setType] = useState<CustomAlert['type']>('PRICE_ABOVE');
  const [value, setValue] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const activeAlerts = alerts.filter(a => !a.isTriggered);
  const triggeredAlerts = alerts.filter(a => a.isTriggered);

  // Auto populate suggest value based on selected coin current price
  const handleSymbolChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sym = e.target.value;
    setSymbol(sym);
    const m = markets.find(x => x.symbol === sym);
    if (m) {
      if (type.startsWith('PRICE')) {
        setValue(m.price.toString());
      } else if (type.startsWith('RSI')) {
        setValue(m.rsi.toString());
      } else {
        setValue('1.5');
      }
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const t = e.target.value as CustomAlert['type'];
    setType(t);
    const m = markets.find(x => x.symbol === symbol);
    if (m) {
      if (t.startsWith('PRICE')) {
        setValue(m.price.toString());
      } else if (t.startsWith('RSI')) {
        setValue('50');
      } else {
        setValue('1.5');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numericValue = parseFloat(value);
    if (isNaN(numericValue) || numericValue <= 0) {
      setError('Please provide a valid threshold trigger value.');
      return;
    }

    onAddAlert({
      symbol,
      type,
      value: numericValue
    });

    // Reset input value field
    const m = markets.find(x => x.symbol === symbol);
    if (m) {
      setValue(type.startsWith('PRICE') ? m.price.toString() : '50');
    }
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-lg overflow-hidden shadow-sm" id="alert-manager-component">
      <div className="bg-[#0a0f1d] px-3 py-2 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-blue-400" />
          <h3 className="text-xs font-sans font-bold text-slate-200">Watchdog Alarms Center</h3>
        </div>
        <span className="text-[9px] bg-blue-900/30 text-blue-400 font-mono border border-blue-500/20 px-1.5 py-0.2 rounded font-bold uppercase tracking-tighter">
          active: {activeAlerts.length}
        </span>
      </div>

      <div className="p-3 space-y-3">
        {/* Create Alert Form */}
        <form onSubmit={handleSubmit} className="p-2.5 bg-slate-900/50 border border-slate-850/80 rounded space-y-2.5">
          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Configure Custom Signal Alarms</span>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5">Asset</label>
              <select
                value={symbol}
                onChange={handleSymbolChange}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-1 text-[10px] text-slate-300 focus:outline-none focus:border-blue-500 font-sans cursor-pointer focus:ring-0"
              >
                {markets.map(m => (
                  <option key={m.symbol} value={m.symbol}>
                    {m.symbol.replace("USDT", "")} (Spot)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5 font-bold">Alarm Rule</label>
              <select
                value={type}
                onChange={handleTypeChange}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-1 text-[10px] text-slate-300 focus:outline-none focus:border-blue-500 font-sans cursor-pointer focus:ring-0"
              >
                <option value="PRICE_ABOVE">📈 Price climbs above</option>
                <option value="PRICE_BELOW">📉 Price falls below</option>
                <option value="RSI_ABOVE">🔴 RSI Overheated</option>
                <option value="RSI_BELOW">🟢 RSI Cold</option>
                <option value="VOLUME_SPIKE">⚡ Vol spike ratio</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-500 block mb-0.5">Threshold</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="42000"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-[10px] text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          {error && <p className="text-[9px] font-mono text-red-400">{error}</p>}

          <div className="flex justify-end pt-0.5">
            <button
              type="submit"
              className="px-2 py-1 font-mono text-[9px] font-bold bg-blue-600 hover:bg-blue-500 text-white rounded transition flex items-center gap-1 cursor-pointer uppercase"
              id="submit-alert-btn"
            >
              <Plus className="w-3 h-3" /> Track Alarm
            </button>
          </div>
        </form>

        {/* Live Active Alerts Directory */}
        <div className="space-y-1.5">
          <span className="text-[9px] uppercase font-mono text-slate-500 block font-bold tracking-widest">Active Alarm Watchdogs</span>
          {activeAlerts.length === 0 ? (
            <div className="text-center p-4 text-[10px] text-slate-500 bg-slate-950/40 border border-dashed border-slate-850 rounded font-mono">
              No monitoring watchdogs set. Use configuration block above.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-0.5">
              {activeAlerts.map(alert => {
                const conditionText = 
                  alert.type === 'PRICE_ABOVE' ? `Price > $${alert.value}` :
                  alert.type === 'PRICE_BELOW' ? `Price < $${alert.value}` :
                  alert.type === 'RSI_ABOVE' ? `RSI > ${alert.value}` :
                  alert.type === 'RSI_BELOW' ? `RSI < ${alert.value}` :
                  `Volume spike >= ${alert.value}x`;

                return (
                  <div key={alert.id} className="p-1.5 bg-slate-950/40 border border-slate-850 rounded flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-200">{alert.symbol.replace("USDT", "")}</span>
                        <span className={`text-[8px] font-mono px-1 rounded ${
                          alert.isActive ? 'bg-blue-950/40 text-blue-400 border border-blue-900/25' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {alert.isActive ? 'RUNNING' : 'PAUSED'}
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5">{conditionText}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onToggleAlert(alert.id)}
                        className="p-1 rounded text-[9px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
                        title={alert.isActive ? 'Pause' : 'Activate'}
                      >
                        {alert.isActive ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5 text-blue-400" />}
                      </button>
                      <button
                        onClick={() => onDeleteAlert(alert.id)}
                        className="p-1 rounded bg-slate-900 border border-slate-800 hover:border-rose-900 hover:text-rose-400 text-slate-500 cursor-pointer"
                        title="Delete Alert"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Triggered History list */}
        <div className="space-y-1.5 pt-2 border-t border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-[9px] uppercase font-mono text-slate-500 block font-bold tracking-widest">Alarm Dispatch Logs</span>
            {triggeredAlerts.length > 0 && (
              <button 
                onClick={onClearHistory}
                className="text-[9px] font-mono text-[8px] font-bold text-red-400 hover:text-red-300 hover:underline transition bg-transparent border-0 cursor-pointer uppercase tracking-tighter"
              >
                Clear History Logs
              </button>
            )}
          </div>

          {triggeredAlerts.length === 0 ? (
            <div className="text-center py-3 text-[10px] text-slate-500 font-mono italic">
              Standby. No watchdog alarm dispatch triggers in current buffer.
            </div>
          ) : (
            <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
              {triggeredAlerts.map(alert => (
                <div key={alert.id} className="p-1.5 bg-red-950/10 border-l-2 border-red-500/80 rounded flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3 text-red-400 shrink-0" />
                    <div>
                      <span className="text-[10px] font-bold text-red-300 font-sans">{alert.symbol}</span>
                      <span className="text-[10px] text-slate-400 font-mono ml-2">
                        {alert.type.replace('_', ' ')}: threshold={alert.value} triggered_at={alert.triggeredValue}
                      </span>
                    </div>
                  </div>
                  <span className="text-[8px] text-slate-500 font-mono">
                    {alert.triggeredAt ? new Date(alert.triggeredAt).toLocaleTimeString() : 'RECENT'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
