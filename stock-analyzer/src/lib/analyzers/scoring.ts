// ============================================
// CONVICTION SCORING SYSTEM
// ============================================
// Combines fundamental and technical scores into final recommendation
// Key features:
// 1. Weighted combination of F & T scores
// 2. Sector-relative comparisons
// 3. Risk assessment
// 4. Entry/exit recommendations
// 5. Position sizing guidance
// ============================================

import {
  ConvictionScore,
  FundamentalScore,
  TechnicalScore,
  FundamentalData,
  TechnicalIndicators,
  PriceData,
  SECTOR_BENCHMARKS,
} from '../types';
import { calculateFundamentalScore } from './fundamental';
import { calculateTechnicalScore } from './technical';

// -------------------- WEIGHTING CONFIGURATION --------------------

// How much to weight fundamentals vs technicals
// Adjust based on investment style:
// - Value investors: 0.7/0.3
// - Growth investors: 0.5/0.5
// - Traders: 0.3/0.7
const FUNDAMENTAL_WEIGHT = 0.55;
const TECHNICAL_WEIGHT = 0.45;

// -------------------- HELPER FUNCTIONS --------------------

/**
 * Determine overall rating based on score
 */
function getRating(score: number): 'STRONG BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG SELL' {
  if (score >= 80) return 'STRONG BUY';
  if (score >= 65) return 'BUY';
  if (score >= 45) return 'HOLD';
  if (score >= 30) return 'SELL';
  return 'STRONG SELL';
}

/**
 * Determine confidence level based on agreement between F & T
 */
function getConfidence(
  fundamentalScore: number,
  technicalScore: number
): 'HIGH' | 'MEDIUM' | 'LOW' {
  const diff = Math.abs(fundamentalScore - technicalScore);

  if (diff < 15) return 'HIGH';    // F & T agree
  if (diff < 30) return 'MEDIUM';  // Some disagreement
  return 'LOW';                     // Significant disagreement
}

/**
 * Assess risk level based on multiple factors
 */
function assessRiskLevel(
  fundamentalScore: FundamentalScore,
  technicalScore: TechnicalScore,
  fundamentalData: FundamentalData,
  indicators: TechnicalIndicators
): 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY HIGH' {
  let riskPoints = 0;

  // Fundamental risks
  if (fundamentalData.ratios.debtToEquity > 1.5) riskPoints += 2;
  if (fundamentalData.ratios.currentRatio < 1) riskPoints += 2;
  if (fundamentalData.ratios.interestCoverage < 3) riskPoints += 2;
  if (fundamentalData.ratios.netMargin < 5) riskPoints += 1;

  // Technical risks
  if (indicators.rsi14 > 75) riskPoints += 1;
  if (indicators.rsi14 < 25) riskPoints += 1; // Falling knife risk
  if ((indicators.atr14 / indicators.ema20) * 100 > 5) riskPoints += 2; // High volatility

  // Score-based risks
  if (fundamentalScore.percentageScore < 40) riskPoints += 2;
  if (technicalScore.percentageScore < 40) riskPoints += 1;

  if (riskPoints >= 8) return 'VERY HIGH';
  if (riskPoints >= 5) return 'HIGH';
  if (riskPoints >= 3) return 'MEDIUM';
  return 'LOW';
}

/**
 * Calculate sector comparison metrics
 */
function calculateSectorComparison(
  fundamentalData: FundamentalData
): {
  vsIndustryPE: number;
  vsIndustryGrowth: number;
  vsIndustryMargin: number;
  percentileRank: number;
} {
  const { ratios, profile } = fundamentalData;
  const benchmark = SECTOR_BENCHMARKS[profile.sector] || SECTOR_BENCHMARKS['Technology'];

  // Calculate relative metrics
  const vsIndustryPE = benchmark.avgPE !== 0
    ? ((benchmark.avgPE - ratios.peRatio) / benchmark.avgPE) * 100
    : 0;

  const vsIndustryGrowth = benchmark.avgRevenueGrowth !== 0
    ? ((ratios.revenueGrowth - benchmark.avgRevenueGrowth) / benchmark.avgRevenueGrowth) * 100
    : 0;

  const vsIndustryMargin = benchmark.avgNetMargin !== 0
    ? ((ratios.netMargin - benchmark.avgNetMargin) / benchmark.avgNetMargin) * 100
    : 0;

  // Calculate simple percentile rank (0-100)
  // This is a simplified calculation - in production, you'd compare against actual peer data
  let percentilePoints = 0;
  if (ratios.peRatio < benchmark.avgPE) percentilePoints += 25;
  if (ratios.revenueGrowth > benchmark.avgRevenueGrowth) percentilePoints += 25;
  if (ratios.netMargin > benchmark.avgNetMargin) percentilePoints += 25;
  if (ratios.roe > benchmark.avgROE) percentilePoints += 25;

  return {
    vsIndustryPE: Number(vsIndustryPE.toFixed(2)),
    vsIndustryGrowth: Number(vsIndustryGrowth.toFixed(2)),
    vsIndustryMargin: Number(vsIndustryMargin.toFixed(2)),
    percentileRank: percentilePoints,
  };
}

/**
 * Generate trade recommendations
 */
function generateRecommendation(
  currentPrice: number,
  indicators: TechnicalIndicators,
  overallScore: number,
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY HIGH'
): {
  action: string;
  entryPrice: number;
  stopLoss: number;
  target1: number;
  target2: number;
  positionSize: string;
  timeframe: string;
} {
  // Calculate key levels
  const atrMultiple = 2;
  const stopDistance = indicators.atr14 * atrMultiple;

  // Entry: Look for pullback to support or EMA
  const entryPrice = Math.min(
    currentPrice,
    indicators.support1,
    indicators.ema20
  );

  // Stop loss: Below support or ATR-based
  const stopLoss = Math.max(
    entryPrice - stopDistance,
    indicators.support2
  );

  // Targets based on R:R ratios
  const riskAmount = entryPrice - stopLoss;
  const target1 = entryPrice + riskAmount * 2; // 2:1 R:R
  const target2 = entryPrice + riskAmount * 3; // 3:1 R:R

  // Position sizing based on risk level
  let positionSize = '';
  if (riskLevel === 'LOW') {
    positionSize = overallScore >= 70 ? '5-7% of portfolio' : '3-5% of portfolio';
  } else if (riskLevel === 'MEDIUM') {
    positionSize = overallScore >= 70 ? '3-5% of portfolio' : '2-3% of portfolio';
  } else if (riskLevel === 'HIGH') {
    positionSize = '1-2% of portfolio';
  } else {
    positionSize = '0.5-1% of portfolio (speculative only)';
  }

  // Determine action
  let action = '';
  if (overallScore >= 80) {
    action = 'Strong Buy - Consider full position';
  } else if (overallScore >= 65) {
    action = 'Buy - Build position on pullbacks';
  } else if (overallScore >= 50) {
    action = 'Hold - Wait for better entry';
  } else if (overallScore >= 35) {
    action = 'Reduce - Trim position on rallies';
  } else {
    action = 'Sell - Exit position';
  }

  // Timeframe
  const timeframe = overallScore >= 60
    ? 'Medium-term (3-12 months)'
    : 'Short-term (1-3 months) - reassess frequently';

  return {
    action,
    entryPrice: Number(entryPrice.toFixed(2)),
    stopLoss: Number(stopLoss.toFixed(2)),
    target1: Number(target1.toFixed(2)),
    target2: Number(target2.toFixed(2)),
    positionSize,
    timeframe,
  };
}

/**
 * Extract key strengths from scores
 */
function extractStrengths(
  fundamentalScore: FundamentalScore,
  technicalScore: TechnicalScore
): string[] {
  const strengths: string[] = [];

  // Fundamental strengths
  const allFundamentalComponents = [
    ...fundamentalScore.components.valuation,
    ...fundamentalScore.components.profitability,
    ...fundamentalScore.components.growth,
    ...fundamentalScore.components.financialHealth,
    ...fundamentalScore.components.efficiency,
  ];

  const topFundamental = allFundamentalComponents
    .filter((c) => c.signal === 'bullish')
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  topFundamental.forEach((c) => {
    strengths.push(`${c.name}: ${c.reason}`);
  });

  // Technical strengths
  const allTechnicalComponents = [
    ...technicalScore.components.trend,
    ...technicalScore.components.momentum,
    ...technicalScore.components.volume,
  ];

  const topTechnical = allTechnicalComponents
    .filter((c) => c.signal === 'bullish')
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  topTechnical.forEach((c) => {
    strengths.push(`${c.name}: ${c.reason}`);
  });

  return strengths;
}

/**
 * Extract key weaknesses from scores
 */
function extractWeaknesses(
  fundamentalScore: FundamentalScore,
  technicalScore: TechnicalScore
): string[] {
  const weaknesses: string[] = [];

  // Fundamental weaknesses
  const allFundamentalComponents = [
    ...fundamentalScore.components.valuation,
    ...fundamentalScore.components.profitability,
    ...fundamentalScore.components.growth,
    ...fundamentalScore.components.financialHealth,
    ...fundamentalScore.components.efficiency,
  ];

  const bottomFundamental = allFundamentalComponents
    .filter((c) => c.signal === 'bearish')
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

  bottomFundamental.forEach((c) => {
    weaknesses.push(`${c.name}: ${c.reason}`);
  });

  // Technical weaknesses
  const allTechnicalComponents = [
    ...technicalScore.components.trend,
    ...technicalScore.components.momentum,
    ...technicalScore.components.volatility,
  ];

  const bottomTechnical = allTechnicalComponents
    .filter((c) => c.signal === 'bearish')
    .sort((a, b) => a.score - b.score)
    .slice(0, 2);

  bottomTechnical.forEach((c) => {
    weaknesses.push(`${c.name}: ${c.reason}`);
  });

  return weaknesses;
}

/**
 * Identify potential catalysts
 */
function identifyCatalysts(
  fundamentalData: FundamentalData,
  technicalScore: TechnicalScore
): string[] {
  const catalysts: string[] = [];
  const { ratios, profile } = fundamentalData;

  // Growth catalysts
  if (ratios.revenueGrowth > 15) {
    catalysts.push('Strong revenue growth could drive earnings surprises');
  }

  if (ratios.epsGrowth > 20) {
    catalysts.push('Accelerating earnings growth');
  }

  // Valuation catalysts
  if (ratios.peRatio < 15 && ratios.roe > 15) {
    catalysts.push('Undervalued relative to profitability - potential rerating');
  }

  // Technical catalysts
  const trendScore = technicalScore.components.trend.reduce(
    (sum, c) => sum + c.score,
    0
  ) / technicalScore.components.trend.length;

  if (trendScore > 70) {
    catalysts.push('Strong uptrend may attract momentum buyers');
  }

  // Sector catalysts
  if (profile.sector === 'Technology' || profile.sector === 'Healthcare') {
    catalysts.push(`${profile.sector} sector tailwinds`);
  }

  // Dividend catalyst
  if (ratios.dividendYield > 3) {
    catalysts.push('Attractive dividend yield provides downside support');
  }

  return catalysts.slice(0, 4);
}

/**
 * Identify key risks
 */
function identifyRisks(
  fundamentalData: FundamentalData,
  technicalScore: TechnicalScore,
  riskLevel: string
): string[] {
  const risks: string[] = [];
  const { ratios } = fundamentalData;

  // Financial risks
  if (ratios.debtToEquity > 1) {
    risks.push(`High leverage (D/E: ${ratios.debtToEquity.toFixed(2)}) increases financial risk`);
  }

  if (ratios.currentRatio < 1.2) {
    risks.push('Low liquidity could cause issues in downturn');
  }

  if (ratios.interestCoverage < 5) {
    risks.push('Interest coverage is tight');
  }

  // Valuation risks
  if (ratios.peRatio > 40) {
    risks.push('High valuation leaves little room for disappointment');
  }

  if (ratios.pegRatio > 2.5) {
    risks.push('Expensive relative to growth rate');
  }

  // Technical risks
  const momentumScore = technicalScore.components.momentum.reduce(
    (sum, c) => sum + c.score,
    0
  ) / technicalScore.components.momentum.length;

  if (momentumScore < 40) {
    risks.push('Weak momentum could lead to further downside');
  }

  // Volatility risk
  if (riskLevel === 'HIGH' || riskLevel === 'VERY HIGH') {
    risks.push('High volatility requires careful position sizing');
  }

  // Growth risks
  if (ratios.revenueGrowth < 0) {
    risks.push('Declining revenue is a major concern');
  }

  return risks.slice(0, 4);
}

// -------------------- MAIN EXPORT --------------------

/**
 * Calculate comprehensive conviction score
 */
export function calculateConvictionScore(
  priceData: PriceData,
  fundamentalData: FundamentalData,
  indicators: TechnicalIndicators
): ConvictionScore {
  // Calculate individual scores
  const fundamentalScore = calculateFundamentalScore(fundamentalData);

  const technicalScore = calculateTechnicalScore(
    indicators,
    priceData.currentPrice,
    priceData.high52Week,
    priceData.low52Week
  );

  // Calculate weighted overall score
  const overallScore =
    fundamentalScore.percentageScore * FUNDAMENTAL_WEIGHT +
    technicalScore.percentageScore * TECHNICAL_WEIGHT;

  // Determine rating and confidence
  const rating = getRating(overallScore);
  const confidence = getConfidence(
    fundamentalScore.percentageScore,
    technicalScore.percentageScore
  );

  // Assess risk level
  const riskLevel = assessRiskLevel(
    fundamentalScore,
    technicalScore,
    fundamentalData,
    indicators
  );

  // Calculate sector comparison
  const sectorComparison = calculateSectorComparison(fundamentalData);

  // Generate recommendation
  const recommendation = generateRecommendation(
    priceData.currentPrice,
    indicators,
    overallScore,
    riskLevel
  );

  // Extract insights
  const strengths = extractStrengths(fundamentalScore, technicalScore);
  const weaknesses = extractWeaknesses(fundamentalScore, technicalScore);
  const catalysts = identifyCatalysts(fundamentalData, technicalScore);
  const risks = identifyRisks(fundamentalData, technicalScore, riskLevel);

  return {
    overallScore: Number(overallScore.toFixed(1)),
    rating,
    confidence,
    fundamentalScore,
    technicalScore,
    riskLevel,
    sectorComparison,
    recommendation,
    strengths,
    weaknesses,
    catalysts,
    risks,
  };
}

/**
 * Quick score for screening (faster, less detailed)
 */
export function calculateQuickScore(
  priceData: PriceData,
  fundamentalData: FundamentalData,
  indicators: TechnicalIndicators
): { score: number; rating: string } {
  const conviction = calculateConvictionScore(
    priceData,
    fundamentalData,
    indicators
  );

  return {
    score: conviction.overallScore,
    rating: conviction.rating,
  };
}
