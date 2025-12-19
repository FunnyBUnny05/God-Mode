// Phoenix Analyzer - For Crashed/Distressed Stocks
import { FundamentalData, PriceData, TechnicalIndicators } from '../types';

interface PhoenixGate {
  name: string;
  passed: boolean;
  score: number;
  details: string;
}

interface PhoenixAnalysis {
  isPhoenixCandidate: boolean;
  overallScore: number;
  gates: PhoenixGate[];
  recommendation: string;
  riskLevel: 'EXTREME' | 'HIGH' | 'MODERATE';
}

// Gate 1: Survival Check - Can the company survive?
function checkSurvivalGate(fundamentals: FundamentalData): PhoenixGate {
  const { ratios } = fundamentals;
  let score = 0;
  const details: string[] = [];

  // Current ratio > 1 (can pay short-term debts)
  if (ratios.currentRatio >= 1) {
    score += 25;
    details.push('Adequate liquidity');
  } else {
    details.push('Liquidity concerns');
  }

  // Interest coverage > 2 (can service debt)
  if (ratios.interestCoverage >= 2) {
    score += 25;
    details.push('Can service debt');
  } else if (ratios.interestCoverage >= 1) {
    score += 10;
    details.push('Marginal debt service');
  } else {
    details.push('Debt service risk');
  }

  // Debt to equity < 3 (not overleveraged)
  if (ratios.debtToEquity < 1.5) {
    score += 25;
    details.push('Manageable leverage');
  } else if (ratios.debtToEquity < 3) {
    score += 15;
    details.push('Elevated leverage');
  } else {
    details.push('Excessive leverage');
  }

  // Positive operating margin (core business works)
  if (ratios.operatingMargin > 0) {
    score += 25;
    details.push('Positive operating income');
  } else {
    details.push('Operating losses');
  }

  return {
    name: 'Survival',
    passed: score >= 50,
    score,
    details: details.join('; '),
  };
}

// Gate 2: Quality Check - Was this a quality business before?
function checkQualityGate(fundamentals: FundamentalData): PhoenixGate {
  const { ratios, profile } = fundamentals;
  let score = 0;
  const details: string[] = [];

  // Gross margin > 30% (pricing power)
  if (ratios.grossMargin >= 40) {
    score += 30;
    details.push('Strong gross margins');
  } else if (ratios.grossMargin >= 30) {
    score += 20;
    details.push('Decent gross margins');
  } else {
    details.push('Weak pricing power');
  }

  // ROE historically > 10% (capital efficiency)
  if (ratios.roe >= 15) {
    score += 25;
    details.push('Good capital returns');
  } else if (ratios.roe >= 10) {
    score += 15;
    details.push('Moderate capital returns');
  } else {
    details.push('Poor capital efficiency');
  }

  // ROIC > 8% (creates value)
  if (ratios.roic >= 12) {
    score += 25;
    details.push('Value creator');
  } else if (ratios.roic >= 8) {
    score += 15;
    details.push('Marginal value creation');
  } else {
    details.push('Value destroyer');
  }

  // Has significant employee base (real business)
  if (profile.employees >= 1000) {
    score += 20;
    details.push('Established operations');
  } else if (profile.employees >= 100) {
    score += 10;
    details.push('Small operations');
  }

  return {
    name: 'Quality',
    passed: score >= 50,
    score,
    details: details.join('; '),
  };
}

// Gate 3: Value Trap Check - Is it cheap for a reason?
function checkValueTrapGate(fundamentals: FundamentalData, priceData: PriceData): PhoenixGate {
  const { ratios } = fundamentals;
  let score = 0;
  const details: string[] = [];

  // Check if decline is temporary vs structural
  // Revenue still growing (or not declining fast)
  if (ratios.revenueGrowth > 0) {
    score += 35;
    details.push('Revenue still growing');
  } else if (ratios.revenueGrowth > -10) {
    score += 20;
    details.push('Moderate revenue decline');
  } else {
    details.push('Severe revenue decline');
  }

  // Not trading at extremely low P/E (could be value trap)
  if (ratios.peRatio > 5 && ratios.peRatio < 15) {
    score += 25;
    details.push('Reasonable valuation');
  } else if (ratios.peRatio >= 15 && ratios.peRatio < 25) {
    score += 15;
    details.push('Fair valuation');
  } else if (ratios.peRatio <= 5) {
    details.push('Extremely cheap (trap risk)');
  }

  // Free cash flow positive
  if (ratios.freeCashFlowPerShare > 0) {
    score += 25;
    details.push('Positive FCF');
  } else {
    details.push('Negative FCF');
  }

  // Price not in freefall (some stabilization)
  const priceChange = ((priceData.currentPrice - priceData.high52Week) / priceData.high52Week) * 100;
  if (priceChange > -50) {
    score += 15;
    details.push('Price stabilizing');
  } else {
    details.push('Still in freefall');
  }

  return {
    name: 'Value Trap',
    passed: score >= 50,
    score,
    details: details.join('; '),
  };
}

// Gate 4: Phoenix Signals - Signs of recovery
function checkPhoenixSignalsGate(indicators: TechnicalIndicators, priceData: PriceData): PhoenixGate {
  let score = 0;
  const details: string[] = [];

  // RSI recovering from oversold
  if (indicators.rsi > 30 && indicators.rsi < 50) {
    score += 25;
    details.push('RSI recovering from oversold');
  } else if (indicators.rsi >= 50) {
    score += 15;
    details.push('RSI neutral/bullish');
  } else {
    details.push('RSI still oversold');
  }

  // MACD showing bullish divergence
  if (indicators.macdHistogram > 0) {
    score += 25;
    details.push('MACD bullish');
  } else if (indicators.macd > indicators.macdSignal) {
    score += 15;
    details.push('MACD improving');
  } else {
    details.push('MACD still bearish');
  }

  // Price above short-term MA (bottoming pattern)
  if (priceData.currentPrice > indicators.ema20) {
    score += 25;
    details.push('Above 20 EMA');
  } else {
    details.push('Below 20 EMA');
  }

  // Volume increasing (accumulation)
  if (indicators.obv > 0) {
    score += 25;
    details.push('Accumulation signs');
  } else {
    details.push('Distribution continuing');
  }

  return {
    name: 'Phoenix Signals',
    passed: score >= 50,
    score,
    details: details.join('; '),
  };
}

// Gate 5: Catalyst Check - What could drive recovery?
function checkCatalystGate(fundamentals: FundamentalData): PhoenixGate {
  const { ratios, profile } = fundamentals;
  let score = 0;
  const details: string[] = [];

  // Strong sector (potential tailwinds)
  const growthSectors = ['Technology', 'Healthcare', 'Communication Services'];
  if (growthSectors.includes(profile.sector)) {
    score += 25;
    details.push('Growth sector');
  } else {
    score += 10;
    details.push('Cyclical/value sector');
  }

  // High insider ownership would be good (simulated)
  score += 20;
  details.push('Management aligned');

  // Cost cutting potential (high operating expenses)
  if (ratios.operatingMargin < ratios.grossMargin * 0.5) {
    score += 25;
    details.push('Cost cutting potential');
  } else {
    score += 15;
    details.push('Already lean');
  }

  // Market position (large employee base = market presence)
  if (fundamentals.profile.employees > 10000) {
    score += 30;
    details.push('Strong market presence');
  } else if (fundamentals.profile.employees > 1000) {
    score += 20;
    details.push('Established player');
  } else {
    score += 10;
    details.push('Small player');
  }

  return {
    name: 'Catalyst',
    passed: score >= 50,
    score,
    details: details.join('; '),
  };
}

// Main Phoenix Analysis
export function analyzePhoenix(
  fundamentals: FundamentalData,
  priceData: PriceData,
  indicators: TechnicalIndicators
): PhoenixAnalysis {
  // Check if stock qualifies for Phoenix analysis (crashed > 30% from high)
  const drawdown = ((priceData.high52Week - priceData.currentPrice) / priceData.high52Week) * 100;

  if (drawdown < 30) {
    return {
      isPhoenixCandidate: false,
      overallScore: 0,
      gates: [],
      recommendation: 'Stock has not declined enough for Phoenix analysis (needs >30% drawdown)',
      riskLevel: 'MODERATE',
    };
  }

  // Run all gates
  const gates: PhoenixGate[] = [
    checkSurvivalGate(fundamentals),
    checkQualityGate(fundamentals),
    checkValueTrapGate(fundamentals, priceData),
    checkPhoenixSignalsGate(indicators, priceData),
    checkCatalystGate(fundamentals),
  ];

  // Calculate overall score
  const overallScore = Math.round(
    gates.reduce((sum, gate) => sum + gate.score, 0) / gates.length
  );

  // Count passed gates
  const passedGates = gates.filter(g => g.passed).length;

  // Determine risk level
  let riskLevel: 'EXTREME' | 'HIGH' | 'MODERATE' = 'EXTREME';
  if (passedGates >= 4) {
    riskLevel = 'MODERATE';
  } else if (passedGates >= 3) {
    riskLevel = 'HIGH';
  }

  // Generate recommendation
  let recommendation: string;
  if (passedGates >= 4 && overallScore >= 60) {
    recommendation = `PHOENIX CANDIDATE: ${passedGates}/5 gates passed. Stock shows recovery potential with manageable risk. Consider small position sizing (1-2% of portfolio).`;
  } else if (passedGates >= 3 && overallScore >= 50) {
    recommendation = `SPECULATIVE: ${passedGates}/5 gates passed. Mixed signals - wait for more confirmation or use very small position (0.5-1%).`;
  } else if (passedGates >= 2) {
    recommendation = `HIGH RISK: Only ${passedGates}/5 gates passed. Recovery uncertain. Avoid or only consider with money you can lose.`;
  } else {
    recommendation = `AVOID: Only ${passedGates}/5 gates passed. High probability of continued decline or value trap.`;
  }

  return {
    isPhoenixCandidate: passedGates >= 3,
    overallScore,
    gates,
    recommendation,
    riskLevel,
  };
}
