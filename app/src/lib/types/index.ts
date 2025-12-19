// ============================================
// STOCK ANALYZER - TYPE DEFINITIONS
// ============================================

export interface OHLCV {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PriceData {
  ticker: string;
  currentPrice: number;
  previousClose: number;
  dayHigh: number;
  dayLow: number;
  high52Week: number;
  low52Week: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  history: OHLCV[];
}

export interface KeyRatios {
  peRatio: number;
  pegRatio: number;
  pbRatio: number;
  psRatio: number;
  evToEbitda: number;
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
  roe: number;
  roa: number;
  roic: number;
  currentRatio: number;
  quickRatio: number;
  debtToEquity: number;
  debtToAssets: number;
  interestCoverage: number;
  revenueGrowth: number;
  epsGrowth: number;
  freeCashFlowPerShare: number;
  dividendYield: number;
}

export interface CompanyProfile {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  description: string;
  employees: number;
  headquarters: string;
}

export interface FundamentalData {
  profile: CompanyProfile;
  ratios: KeyRatios;
}

export interface TechnicalIndicators {
  ema20: number;
  ema50: number;
  ema200: number;
  sma20: number;
  sma50: number;
  sma200: number;
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHistogram: number;
  atr: number;
  adx: number;
  bollingerUpper: number;
  bollingerMiddle: number;
  bollingerLower: number;
  bollingerWidth: number;
  obv: number;
  stochasticK: number;
  stochasticD: number;
  vwap: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  momentum: 'strong' | 'moderate' | 'weak';
  volatility: 'high' | 'medium' | 'low';
}

export interface ConvictionScore {
  overall: number;
  fundamental: number;
  technical: number;
  rating: 'STRONG BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG SELL';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  signals: string[];
  narrative: string;
}

export interface PhoenixGate {
  name: string;
  passed: boolean;
  score: number;
  details: string;
}

export interface PhoenixAnalysis {
  isCandidate: boolean;
  score: number;
  gates: PhoenixGate[];
  recommendation: string;
  riskLevel: 'EXTREME' | 'HIGH' | 'MODERATE';
}

export interface TradingLevels {
  entry: number;
  stopLoss: number;
  target1: number;
  target2: number;
  target3: number;
}

export interface ScoreBreakdown {
  valuation: number;
  profitability: number;
  growth: number;
  health: number;
}

export interface TechnicalBreakdown {
  trend: number;
  momentum: number;
  volume: number;
  volatility: number;
}

export interface StockAnalysis {
  ticker: string;
  timestamp: string;
  priceData: PriceData;
  fundamentalData: FundamentalData;
  indicators: TechnicalIndicators;
  convictionScore: ConvictionScore;
  tradingLevels: TradingLevels;
  fundamentalBreakdown: ScoreBreakdown;
  technicalBreakdown: TechnicalBreakdown;
  phoenixAnalysis?: PhoenixAnalysis;
}

// Sector benchmarks for comparison
export const SECTOR_BENCHMARKS = {
  Technology: { peRatio: 28, pbRatio: 8, grossMargin: 50, operatingMargin: 20, netMargin: 15, roe: 18, growth: 12 },
  Healthcare: { peRatio: 22, pbRatio: 4, grossMargin: 55, operatingMargin: 15, netMargin: 10, roe: 14, growth: 8 },
  'Financial Services': { peRatio: 12, pbRatio: 1.5, grossMargin: 60, operatingMargin: 30, netMargin: 20, roe: 12, growth: 5 },
  ConsumerCyclical: { peRatio: 18, pbRatio: 3, grossMargin: 35, operatingMargin: 10, netMargin: 8, roe: 15, growth: 6 },
  CommunicationServices: { peRatio: 20, pbRatio: 3, grossMargin: 50, operatingMargin: 20, netMargin: 12, roe: 12, growth: 6 },
  Industrials: { peRatio: 18, pbRatio: 3, grossMargin: 30, operatingMargin: 12, netMargin: 8, roe: 14, growth: 5 },
  Energy: { peRatio: 10, pbRatio: 1.5, grossMargin: 40, operatingMargin: 15, netMargin: 10, roe: 12, growth: 3 },
};
