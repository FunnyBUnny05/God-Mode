// ============================================
// STOCK ANALYZER - TYPE DEFINITIONS
// ============================================

// -------------------- PRICE DATA --------------------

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
  change: number;
  changePercent: number;
  high52Week: number;
  low52Week: number;
  marketCap: number;
  avgVolume: number;
  historicalPrices: OHLCV[];
}

// -------------------- FUNDAMENTAL DATA --------------------

export interface IncomeStatement {
  date: string;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  grossProfitRatio: number;
  operatingIncome: number;
  operatingIncomeRatio: number;
  netIncome: number;
  netIncomeRatio: number;
  eps: number;
  epsDiluted: number;
}

export interface BalanceSheet {
  date: string;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  totalDebt: number;
  cash: number;
  currentAssets: number;
  currentLiabilities: number;
  inventory: number;
  receivables: number;
  payables: number;
}

export interface CashFlowStatement {
  date: string;
  operatingCashFlow: number;
  capitalExpenditure: number;
  freeCashFlow: number;
  dividendsPaid: number;
  stockRepurchased: number;
}

export interface KeyRatios {
  // Valuation Ratios
  peRatio: number;
  pegRatio: number;
  pbRatio: number;
  psRatio: number;
  evToEbitda: number;
  evToRevenue: number;

  // Profitability Ratios
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
  roe: number;
  roa: number;
  roic: number;

  // Liquidity Ratios
  currentRatio: number;
  quickRatio: number;
  cashRatio: number;

  // Leverage Ratios
  debtToEquity: number;
  debtToAssets: number;
  interestCoverage: number;

  // Efficiency Ratios
  assetTurnover: number;
  inventoryTurnover: number;
  receivablesTurnover: number;

  // Growth Rates (YoY)
  revenueGrowth: number;
  epsGrowth: number;
  netIncomeGrowth: number;

  // Per Share Data
  bookValuePerShare: number;
  freeCashFlowPerShare: number;
  dividendPerShare: number;
  dividendYield: number;
  payoutRatio: number;
}

export interface CompanyProfile {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  description: string;
  ceo: string;
  employees: number;
  headquarters: string;
  website: string;
  ipoDate: string;
}

export interface FundamentalData {
  profile: CompanyProfile;
  ratios: KeyRatios;
  incomeStatements: IncomeStatement[];
  balanceSheets: BalanceSheet[];
  cashFlowStatements: CashFlowStatement[];
}

// -------------------- TECHNICAL INDICATORS --------------------

export interface TechnicalIndicators {
  // Moving Averages
  ema10: number;
  ema20: number;
  ema50: number;
  ema200: number;
  sma10: number;
  sma20: number;
  sma50: number;
  sma200: number;

  // Momentum Indicators
  rsi14: number;
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
  };
  stochastic: {
    k: number;
    d: number;
  };

  // Volatility Indicators
  atr14: number;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
    width: number;
  };

  // Volume Indicators
  obv: number;
  obvTrend: 'bullish' | 'bearish' | 'neutral';
  volumeRatio: number; // Current vs Average

  // Trend Indicators
  adx: number;
  trendStrength: 'strong' | 'moderate' | 'weak' | 'none';

  // Price Levels
  pivotPoint: number;
  resistance1: number;
  resistance2: number;
  support1: number;
  support2: number;
}

// -------------------- SCORING SYSTEM --------------------

export interface ScoreComponent {
  name: string;
  value: number;
  maxScore: number;
  score: number;
  weight: number;
  weightedScore: number;
  signal: 'bullish' | 'bearish' | 'neutral';
  reason: string;
}

export interface FundamentalScore {
  totalScore: number;
  maxPossibleScore: number;
  percentageScore: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  components: {
    valuation: ScoreComponent[];
    profitability: ScoreComponent[];
    growth: ScoreComponent[];
    financialHealth: ScoreComponent[];
    efficiency: ScoreComponent[];
  };
  summary: string;
}

export interface TechnicalScore {
  totalScore: number;
  maxPossibleScore: number;
  percentageScore: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  components: {
    trend: ScoreComponent[];
    momentum: ScoreComponent[];
    volatility: ScoreComponent[];
    volume: ScoreComponent[];
    priceAction: ScoreComponent[];
  };
  summary: string;
}

export interface ConvictionScore {
  overallScore: number;
  rating: 'STRONG BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG SELL';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  fundamentalScore: FundamentalScore;
  technicalScore: TechnicalScore;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY HIGH';

  // Sector-adjusted scores
  sectorComparison: {
    vsIndustryPE: number;
    vsIndustryGrowth: number;
    vsIndustryMargin: number;
    percentileRank: number;
  };

  // Action recommendations
  recommendation: {
    action: string;
    entryPrice: number;
    stopLoss: number;
    target1: number;
    target2: number;
    positionSize: string;
    timeframe: string;
  };

  strengths: string[];
  weaknesses: string[];
  catalysts: string[];
  risks: string[];
}

// -------------------- PHOENIX ANALYZER --------------------

export interface PhoenixGate {
  name: string;
  passed: boolean;
  score: number;
  maxScore: number;
  checks: {
    name: string;
    passed: boolean;
    value: number | string;
    threshold: number | string;
    reason: string;
  }[];
}

export interface PhoenixAnalysis {
  isPhoenixCandidate: boolean;
  crashDepth: number; // How much it dropped from high
  crashDate: string;
  gatesPassed: number;
  totalGates: number;
  gates: {
    survival: PhoenixGate;
    quality: PhoenixGate;
    valueTrap: PhoenixGate;
    phoenixSignals: PhoenixGate;
    catalyst: PhoenixGate;
  };
  recoveryPotential: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  riskRewardRatio: number;
  recommendation: string;
}

// -------------------- COMPLETE ANALYSIS --------------------

export interface StockAnalysis {
  ticker: string;
  analyzedAt: string;
  priceData: PriceData;
  fundamentalData: FundamentalData;
  technicalIndicators: TechnicalIndicators;
  convictionScore: ConvictionScore;
  phoenixAnalysis?: PhoenixAnalysis;
}

// -------------------- SECTOR BENCHMARKS --------------------

export interface SectorBenchmark {
  sector: string;
  avgPE: number;
  avgPB: number;
  avgROE: number;
  avgGrossMargin: number;
  avgNetMargin: number;
  avgDebtToEquity: number;
  avgRevenueGrowth: number;
}

export const SECTOR_BENCHMARKS: Record<string, SectorBenchmark> = {
  'Technology': {
    sector: 'Technology',
    avgPE: 28,
    avgPB: 6.5,
    avgROE: 18,
    avgGrossMargin: 55,
    avgNetMargin: 15,
    avgDebtToEquity: 0.4,
    avgRevenueGrowth: 12,
  },
  'Healthcare': {
    sector: 'Healthcare',
    avgPE: 22,
    avgPB: 4.0,
    avgROE: 14,
    avgGrossMargin: 45,
    avgNetMargin: 10,
    avgDebtToEquity: 0.6,
    avgRevenueGrowth: 8,
  },
  'Financial Services': {
    sector: 'Financial Services',
    avgPE: 12,
    avgPB: 1.2,
    avgROE: 12,
    avgGrossMargin: 60,
    avgNetMargin: 20,
    avgDebtToEquity: 1.5,
    avgRevenueGrowth: 5,
  },
  'Consumer Cyclical': {
    sector: 'Consumer Cyclical',
    avgPE: 18,
    avgPB: 3.5,
    avgROE: 15,
    avgGrossMargin: 35,
    avgNetMargin: 8,
    avgDebtToEquity: 0.8,
    avgRevenueGrowth: 6,
  },
  'Consumer Defensive': {
    sector: 'Consumer Defensive',
    avgPE: 20,
    avgPB: 4.0,
    avgROE: 20,
    avgGrossMargin: 40,
    avgNetMargin: 10,
    avgDebtToEquity: 0.7,
    avgRevenueGrowth: 4,
  },
  'Industrials': {
    sector: 'Industrials',
    avgPE: 18,
    avgPB: 3.0,
    avgROE: 14,
    avgGrossMargin: 30,
    avgNetMargin: 8,
    avgDebtToEquity: 0.6,
    avgRevenueGrowth: 5,
  },
  'Energy': {
    sector: 'Energy',
    avgPE: 10,
    avgPB: 1.5,
    avgROE: 12,
    avgGrossMargin: 40,
    avgNetMargin: 10,
    avgDebtToEquity: 0.5,
    avgRevenueGrowth: 3,
  },
  'Utilities': {
    sector: 'Utilities',
    avgPE: 16,
    avgPB: 1.8,
    avgROE: 10,
    avgGrossMargin: 45,
    avgNetMargin: 12,
    avgDebtToEquity: 1.2,
    avgRevenueGrowth: 2,
  },
  'Real Estate': {
    sector: 'Real Estate',
    avgPE: 35,
    avgPB: 2.0,
    avgROE: 8,
    avgGrossMargin: 55,
    avgNetMargin: 25,
    avgDebtToEquity: 1.0,
    avgRevenueGrowth: 4,
  },
  'Materials': {
    sector: 'Materials',
    avgPE: 14,
    avgPB: 2.0,
    avgROE: 12,
    avgGrossMargin: 30,
    avgNetMargin: 8,
    avgDebtToEquity: 0.5,
    avgRevenueGrowth: 4,
  },
  'Communication Services': {
    sector: 'Communication Services',
    avgPE: 20,
    avgPB: 3.0,
    avgROE: 12,
    avgGrossMargin: 50,
    avgNetMargin: 12,
    avgDebtToEquity: 0.8,
    avgRevenueGrowth: 6,
  },
};
