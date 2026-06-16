export interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  rsi: number;
  rsiStatus: 'Overbought' | 'Oversold' | 'Neutral';
  volumeRatio: number;
  closes: number[];
}

export interface CustomAlert {
  id: string;
  symbol: string;
  type: 'PRICE_ABOVE' | 'PRICE_BELOW' | 'RSI_ABOVE' | 'RSI_BELOW' | 'VOLUME_SPIKE';
  value: number;
  isActive: boolean;
  isTriggered: boolean;
  triggeredAt?: string;
  triggeredValue?: number;
}

export interface GeminiAnalysis {
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  sentimentScore: number;
  newsSummary: string;
  socialSentiment: string;
  technicalExplanation: string;
  aiSignal: 'Strong Buy' | 'Accumulate' | 'Hold' | 'Reduce' | 'Strong Sell';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Extreme';
  reasoningChecklist: string[];
}
