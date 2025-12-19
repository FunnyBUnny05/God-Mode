// ============================================
// IMPROVED FUNDAMENTAL SCORING SYSTEM
// ============================================
// Scores a company's financial health using sector-adjusted metrics
// Key improvements:
// 1. Sector-relative comparisons (vs industry average)
// 2. Weighted scoring based on importance
// 3. Quality adjustments for consistency
// 4. Trend analysis (improving/declining)
// 5. Margin of safety calculations
// ============================================

import {
  FundamentalData,
  KeyRatios,
  FundamentalScore,
  ScoreComponent,
  SECTOR_BENCHMARKS,
  SectorBenchmark,
  IncomeStatement,
} from '../types';

// -------------------- SCORING WEIGHTS --------------------
// These weights determine how much each category contributes to the final score

const CATEGORY_WEIGHTS = {
  valuation: 0.25,      // Is the stock cheap or expensive?
  profitability: 0.25,  // Does it make money efficiently?
  growth: 0.20,         // Is it growing?
  financialHealth: 0.20, // Can it survive a downturn?
  efficiency: 0.10,      // Does it use resources well?
};

// -------------------- HELPER FUNCTIONS --------------------

/**
 * Get sector benchmark, fallback to 'Technology' if not found
 */
function getSectorBenchmark(sector: string): SectorBenchmark {
  return SECTOR_BENCHMARKS[sector] || SECTOR_BENCHMARKS['Technology'];
}

/**
 * Calculate score based on value relative to thresholds
 * Returns 0-100 score
 */
function scoreValue(
  value: number,
  thresholds: { excellent: number; good: number; fair: number; poor: number },
  higherIsBetter: boolean = true
): number {
  if (higherIsBetter) {
    if (value >= thresholds.excellent) return 100;
    if (value >= thresholds.good) return 75;
    if (value >= thresholds.fair) return 50;
    if (value >= thresholds.poor) return 25;
    return 0;
  } else {
    // Lower is better (e.g., P/E ratio, debt)
    if (value <= thresholds.excellent) return 100;
    if (value <= thresholds.good) return 75;
    if (value <= thresholds.fair) return 50;
    if (value <= thresholds.poor) return 25;
    return 0;
  }
}

/**
 * Calculate score relative to sector average
 * Returns -50 to +50 adjustment
 */
function sectorAdjustment(value: number, sectorAvg: number, higherIsBetter: boolean = true): number {
  if (sectorAvg === 0) return 0;

  const percentDiff = ((value - sectorAvg) / sectorAvg) * 100;

  if (higherIsBetter) {
    // Better than sector = positive adjustment
    if (percentDiff > 50) return 25;
    if (percentDiff > 20) return 15;
    if (percentDiff > 0) return 5;
    if (percentDiff > -20) return -5;
    if (percentDiff > -50) return -15;
    return -25;
  } else {
    // Lower than sector = positive adjustment (e.g., P/E)
    if (percentDiff < -50) return 25;
    if (percentDiff < -20) return 15;
    if (percentDiff < 0) return 5;
    if (percentDiff < 20) return -5;
    if (percentDiff < 50) return -15;
    return -25;
  }
}

/**
 * Determine signal based on score
 */
function getSignal(score: number): 'bullish' | 'bearish' | 'neutral' {
  if (score >= 65) return 'bullish';
  if (score <= 35) return 'bearish';
  return 'neutral';
}

/**
 * Calculate trend from income statements
 */
function calculateGrowthTrend(statements: IncomeStatement[]): {
  revenueGrowth: number;
  profitGrowth: number;
  isAccelerating: boolean;
} {
  if (statements.length < 5) {
    return { revenueGrowth: 0, profitGrowth: 0, isAccelerating: false };
  }

  // Compare last quarter to year-ago quarter
  const recent = statements[0];
  const yearAgo = statements[4];

  const revenueGrowth = ((recent.revenue - yearAgo.revenue) / yearAgo.revenue) * 100;
  const profitGrowth = yearAgo.netIncome !== 0
    ? ((recent.netIncome - yearAgo.netIncome) / Math.abs(yearAgo.netIncome)) * 100
    : 0;

  // Check if growth is accelerating (compare to previous period)
  let isAccelerating = false;
  if (statements.length >= 8) {
    const prevRecent = statements[4];
    const prevYearAgo = statements[8];
    const prevRevenueGrowth = ((prevRecent.revenue - prevYearAgo.revenue) / prevYearAgo.revenue) * 100;
    isAccelerating = revenueGrowth > prevRevenueGrowth;
  }

  return {
    revenueGrowth: Number(revenueGrowth.toFixed(2)),
    profitGrowth: Number(profitGrowth.toFixed(2)),
    isAccelerating,
  };
}

// -------------------- VALUATION SCORING --------------------

function scoreValuation(ratios: KeyRatios, benchmark: SectorBenchmark): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // P/E Ratio (lower is better, but not too low)
  const peScore = ratios.peRatio > 0
    ? scoreValue(ratios.peRatio, { excellent: 10, good: 15, fair: 25, poor: 40 }, false)
    : 0;
  const peAdjusted = Math.max(0, Math.min(100, peScore + sectorAdjustment(ratios.peRatio, benchmark.avgPE, false)));

  components.push({
    name: 'P/E Ratio',
    value: ratios.peRatio,
    maxScore: 100,
    score: peAdjusted,
    weight: 0.35,
    weightedScore: peAdjusted * 0.35,
    signal: getSignal(peAdjusted),
    reason: ratios.peRatio < benchmark.avgPE
      ? `Trading at ${((1 - ratios.peRatio / benchmark.avgPE) * 100).toFixed(0)}% discount to sector`
      : `Trading at ${((ratios.peRatio / benchmark.avgPE - 1) * 100).toFixed(0)}% premium to sector`,
  });

  // PEG Ratio (accounts for growth)
  const pegScore = ratios.pegRatio > 0
    ? scoreValue(ratios.pegRatio, { excellent: 0.8, good: 1.2, fair: 2, poor: 3 }, false)
    : 50;

  components.push({
    name: 'PEG Ratio',
    value: ratios.pegRatio,
    maxScore: 100,
    score: pegScore,
    weight: 0.25,
    weightedScore: pegScore * 0.25,
    signal: getSignal(pegScore),
    reason: ratios.pegRatio < 1 ? 'Undervalued relative to growth' :
            ratios.pegRatio < 2 ? 'Fair value relative to growth' :
            'Expensive relative to growth',
  });

  // P/B Ratio
  const pbScore = scoreValue(ratios.pbRatio, { excellent: 1, good: 2, fair: 4, poor: 8 }, false);
  const pbAdjusted = Math.max(0, Math.min(100, pbScore + sectorAdjustment(ratios.pbRatio, benchmark.avgPB, false)));

  components.push({
    name: 'P/B Ratio',
    value: ratios.pbRatio,
    maxScore: 100,
    score: pbAdjusted,
    weight: 0.20,
    weightedScore: pbAdjusted * 0.20,
    signal: getSignal(pbAdjusted),
    reason: ratios.pbRatio < 1 ? 'Trading below book value' :
            ratios.pbRatio < 3 ? 'Reasonable price to book' :
            'High premium to book value',
  });

  // EV/EBITDA
  const evEbitdaScore = scoreValue(ratios.evToEbitda, { excellent: 8, good: 12, fair: 18, poor: 25 }, false);

  components.push({
    name: 'EV/EBITDA',
    value: ratios.evToEbitda,
    maxScore: 100,
    score: evEbitdaScore,
    weight: 0.20,
    weightedScore: evEbitdaScore * 0.20,
    signal: getSignal(evEbitdaScore),
    reason: ratios.evToEbitda < 10 ? 'Attractive enterprise valuation' :
            ratios.evToEbitda < 15 ? 'Fair enterprise valuation' :
            'Expensive enterprise valuation',
  });

  return components;
}

// -------------------- PROFITABILITY SCORING --------------------

function scoreProfitability(ratios: KeyRatios, benchmark: SectorBenchmark): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // ROE (Return on Equity)
  const roeScore = scoreValue(ratios.roe, { excellent: 20, good: 15, fair: 10, poor: 5 }, true);
  const roeAdjusted = Math.max(0, Math.min(100, roeScore + sectorAdjustment(ratios.roe, benchmark.avgROE, true)));

  components.push({
    name: 'ROE',
    value: ratios.roe,
    maxScore: 100,
    score: roeAdjusted,
    weight: 0.30,
    weightedScore: roeAdjusted * 0.30,
    signal: getSignal(roeAdjusted),
    reason: ratios.roe > 20 ? 'Excellent return on equity' :
            ratios.roe > 12 ? 'Good return on equity' :
            'Below average return on equity',
  });

  // ROIC (Return on Invested Capital)
  const roicScore = scoreValue(ratios.roic, { excellent: 18, good: 12, fair: 8, poor: 4 }, true);

  components.push({
    name: 'ROIC',
    value: ratios.roic,
    maxScore: 100,
    score: roicScore,
    weight: 0.25,
    weightedScore: roicScore * 0.25,
    signal: getSignal(roicScore),
    reason: ratios.roic > 15 ? 'Creating significant shareholder value' :
            ratios.roic > 10 ? 'Adequate capital returns' :
            'Poor capital allocation',
  });

  // Gross Margin
  const grossMarginScore = scoreValue(ratios.grossMargin, { excellent: 50, good: 35, fair: 20, poor: 10 }, true);
  const grossAdjusted = Math.max(0, Math.min(100, grossMarginScore + sectorAdjustment(ratios.grossMargin, benchmark.avgGrossMargin, true)));

  components.push({
    name: 'Gross Margin',
    value: ratios.grossMargin,
    maxScore: 100,
    score: grossAdjusted,
    weight: 0.20,
    weightedScore: grossAdjusted * 0.20,
    signal: getSignal(grossAdjusted),
    reason: ratios.grossMargin > 40 ? 'Strong pricing power' :
            ratios.grossMargin > 25 ? 'Adequate pricing power' :
            'Low margins indicate commodity business',
  });

  // Net Margin
  const netMarginScore = scoreValue(ratios.netMargin, { excellent: 20, good: 12, fair: 6, poor: 2 }, true);
  const netAdjusted = Math.max(0, Math.min(100, netMarginScore + sectorAdjustment(ratios.netMargin, benchmark.avgNetMargin, true)));

  components.push({
    name: 'Net Margin',
    value: ratios.netMargin,
    maxScore: 100,
    score: netAdjusted,
    weight: 0.25,
    weightedScore: netAdjusted * 0.25,
    signal: getSignal(netAdjusted),
    reason: ratios.netMargin > 15 ? 'Highly profitable operations' :
            ratios.netMargin > 8 ? 'Healthy profitability' :
            'Thin profit margins',
  });

  return components;
}

// -------------------- GROWTH SCORING --------------------

function scoreGrowth(ratios: KeyRatios, benchmark: SectorBenchmark, trend: { revenueGrowth: number; profitGrowth: number; isAccelerating: boolean }): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Revenue Growth
  const revenueGrowthScore = scoreValue(ratios.revenueGrowth, { excellent: 20, good: 10, fair: 5, poor: 0 }, true);
  const revenueAdjusted = Math.max(0, Math.min(100, revenueGrowthScore + sectorAdjustment(ratios.revenueGrowth, benchmark.avgRevenueGrowth, true)));

  // Bonus for accelerating growth
  const accelerationBonus = trend.isAccelerating ? 10 : 0;

  components.push({
    name: 'Revenue Growth',
    value: ratios.revenueGrowth,
    maxScore: 100,
    score: Math.min(100, revenueAdjusted + accelerationBonus),
    weight: 0.35,
    weightedScore: Math.min(100, revenueAdjusted + accelerationBonus) * 0.35,
    signal: getSignal(revenueAdjusted),
    reason: ratios.revenueGrowth > 15 ? 'Strong revenue growth' :
            ratios.revenueGrowth > 5 ? 'Moderate revenue growth' :
            ratios.revenueGrowth > 0 ? 'Slow revenue growth' :
            'Revenue declining',
  });

  // EPS Growth
  const epsGrowthScore = scoreValue(ratios.epsGrowth, { excellent: 25, good: 15, fair: 5, poor: -5 }, true);

  components.push({
    name: 'EPS Growth',
    value: ratios.epsGrowth,
    maxScore: 100,
    score: Math.max(0, epsGrowthScore),
    weight: 0.35,
    weightedScore: Math.max(0, epsGrowthScore) * 0.35,
    signal: getSignal(epsGrowthScore),
    reason: ratios.epsGrowth > 20 ? 'Excellent earnings growth' :
            ratios.epsGrowth > 10 ? 'Good earnings growth' :
            ratios.epsGrowth > 0 ? 'Modest earnings growth' :
            'Earnings declining',
  });

  // Free Cash Flow Growth (using FCF per share growth as proxy)
  const fcfScore = scoreValue(ratios.freeCashFlowPerShare, { excellent: 10, good: 5, fair: 2, poor: 0 }, true);

  components.push({
    name: 'FCF per Share',
    value: ratios.freeCashFlowPerShare,
    maxScore: 100,
    score: fcfScore,
    weight: 0.30,
    weightedScore: fcfScore * 0.30,
    signal: getSignal(fcfScore),
    reason: ratios.freeCashFlowPerShare > 5 ? 'Strong cash generation' :
            ratios.freeCashFlowPerShare > 2 ? 'Adequate cash generation' :
            'Weak cash generation',
  });

  return components;
}

// -------------------- FINANCIAL HEALTH SCORING --------------------

function scoreFinancialHealth(ratios: KeyRatios, benchmark: SectorBenchmark): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Current Ratio
  const currentRatioScore = scoreValue(ratios.currentRatio, { excellent: 2, good: 1.5, fair: 1, poor: 0.8 }, true);

  components.push({
    name: 'Current Ratio',
    value: ratios.currentRatio,
    maxScore: 100,
    score: currentRatioScore,
    weight: 0.25,
    weightedScore: currentRatioScore * 0.25,
    signal: getSignal(currentRatioScore),
    reason: ratios.currentRatio > 1.5 ? 'Strong short-term liquidity' :
            ratios.currentRatio > 1 ? 'Adequate liquidity' :
            'Liquidity concern',
  });

  // Debt to Equity
  const debtEquityScore = scoreValue(ratios.debtToEquity, { excellent: 0.3, good: 0.6, fair: 1, poor: 2 }, false);
  const debtAdjusted = Math.max(0, Math.min(100, debtEquityScore + sectorAdjustment(ratios.debtToEquity, benchmark.avgDebtToEquity, false)));

  components.push({
    name: 'Debt/Equity',
    value: ratios.debtToEquity,
    maxScore: 100,
    score: debtAdjusted,
    weight: 0.30,
    weightedScore: debtAdjusted * 0.30,
    signal: getSignal(debtAdjusted),
    reason: ratios.debtToEquity < 0.5 ? 'Conservative leverage' :
            ratios.debtToEquity < 1 ? 'Moderate leverage' :
            'High debt levels',
  });

  // Interest Coverage
  const interestCoverageScore = scoreValue(ratios.interestCoverage, { excellent: 10, good: 5, fair: 3, poor: 1.5 }, true);

  components.push({
    name: 'Interest Coverage',
    value: ratios.interestCoverage,
    maxScore: 100,
    score: interestCoverageScore,
    weight: 0.25,
    weightedScore: interestCoverageScore * 0.25,
    signal: getSignal(interestCoverageScore),
    reason: ratios.interestCoverage > 8 ? 'Easily covers interest payments' :
            ratios.interestCoverage > 3 ? 'Adequate interest coverage' :
            'Interest coverage at risk',
  });

  // Quick Ratio (stricter than current ratio)
  const quickRatioScore = scoreValue(ratios.quickRatio, { excellent: 1.5, good: 1, fair: 0.7, poor: 0.5 }, true);

  components.push({
    name: 'Quick Ratio',
    value: ratios.quickRatio,
    maxScore: 100,
    score: quickRatioScore,
    weight: 0.20,
    weightedScore: quickRatioScore * 0.20,
    signal: getSignal(quickRatioScore),
    reason: ratios.quickRatio > 1 ? 'Can meet obligations without selling inventory' :
            ratios.quickRatio > 0.7 ? 'Adequate quick liquidity' :
            'May need to liquidate inventory to pay bills',
  });

  return components;
}

// -------------------- EFFICIENCY SCORING --------------------

function scoreEfficiency(ratios: KeyRatios): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Asset Turnover
  const assetTurnoverScore = scoreValue(ratios.assetTurnover, { excellent: 1.2, good: 0.8, fair: 0.5, poor: 0.3 }, true);

  components.push({
    name: 'Asset Turnover',
    value: ratios.assetTurnover,
    maxScore: 100,
    score: assetTurnoverScore,
    weight: 0.35,
    weightedScore: assetTurnoverScore * 0.35,
    signal: getSignal(assetTurnoverScore),
    reason: ratios.assetTurnover > 1 ? 'Efficient use of assets' :
            ratios.assetTurnover > 0.5 ? 'Average asset efficiency' :
            'Underutilizing assets',
  });

  // Inventory Turnover
  const inventoryTurnoverScore = scoreValue(ratios.inventoryTurnover, { excellent: 12, good: 8, fair: 5, poor: 3 }, true);

  components.push({
    name: 'Inventory Turnover',
    value: ratios.inventoryTurnover,
    maxScore: 100,
    score: inventoryTurnoverScore,
    weight: 0.30,
    weightedScore: inventoryTurnoverScore * 0.30,
    signal: getSignal(inventoryTurnoverScore),
    reason: ratios.inventoryTurnover > 10 ? 'Excellent inventory management' :
            ratios.inventoryTurnover > 5 ? 'Good inventory management' :
            'Slow-moving inventory',
  });

  // Receivables Turnover
  const receivablesTurnoverScore = scoreValue(ratios.receivablesTurnover, { excellent: 12, good: 8, fair: 5, poor: 3 }, true);

  components.push({
    name: 'Receivables Turnover',
    value: ratios.receivablesTurnover,
    maxScore: 100,
    score: receivablesTurnoverScore,
    weight: 0.35,
    weightedScore: receivablesTurnoverScore * 0.35,
    signal: getSignal(receivablesTurnoverScore),
    reason: ratios.receivablesTurnover > 10 ? 'Collecting payments quickly' :
            ratios.receivablesTurnover > 6 ? 'Average collection efficiency' :
            'Slow collections',
  });

  return components;
}

// -------------------- GRADE CALCULATION --------------------

function calculateGrade(percentageScore: number): 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F' {
  if (percentageScore >= 90) return 'A+';
  if (percentageScore >= 80) return 'A';
  if (percentageScore >= 70) return 'B+';
  if (percentageScore >= 60) return 'B';
  if (percentageScore >= 50) return 'C+';
  if (percentageScore >= 40) return 'C';
  if (percentageScore >= 30) return 'D';
  return 'F';
}

// -------------------- MAIN EXPORT --------------------

/**
 * Calculate comprehensive fundamental score
 */
export function calculateFundamentalScore(data: FundamentalData): FundamentalScore {
  const { ratios, profile, incomeStatements } = data;
  const benchmark = getSectorBenchmark(profile.sector);

  // Calculate growth trend
  const trend = calculateGrowthTrend(incomeStatements);

  // Score each category
  const valuationComponents = scoreValuation(ratios, benchmark);
  const profitabilityComponents = scoreProfitability(ratios, benchmark);
  const growthComponents = scoreGrowth(ratios, benchmark, trend);
  const financialHealthComponents = scoreFinancialHealth(ratios, benchmark);
  const efficiencyComponents = scoreEfficiency(ratios);

  // Calculate category totals
  const valuationTotal = valuationComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const profitabilityTotal = profitabilityComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const growthTotal = growthComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const financialHealthTotal = financialHealthComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const efficiencyTotal = efficiencyComponents.reduce((sum, c) => sum + c.weightedScore, 0);

  // Calculate weighted total score
  const totalScore =
    valuationTotal * CATEGORY_WEIGHTS.valuation +
    profitabilityTotal * CATEGORY_WEIGHTS.profitability +
    growthTotal * CATEGORY_WEIGHTS.growth +
    financialHealthTotal * CATEGORY_WEIGHTS.financialHealth +
    efficiencyTotal * CATEGORY_WEIGHTS.efficiency;

  const maxPossibleScore = 100;
  const percentageScore = Number(totalScore.toFixed(1));
  const grade = calculateGrade(percentageScore);

  // Generate summary
  const bullishCount = [
    ...valuationComponents,
    ...profitabilityComponents,
    ...growthComponents,
    ...financialHealthComponents,
    ...efficiencyComponents,
  ].filter((c) => c.signal === 'bullish').length;

  const bearishCount = [
    ...valuationComponents,
    ...profitabilityComponents,
    ...growthComponents,
    ...financialHealthComponents,
    ...efficiencyComponents,
  ].filter((c) => c.signal === 'bearish').length;

  let summary = '';
  if (percentageScore >= 70) {
    summary = `${profile.name} shows strong fundamentals with ${bullishCount} bullish signals. `;
    summary += `The company demonstrates solid profitability and financial health relative to its ${profile.sector} peers.`;
  } else if (percentageScore >= 50) {
    summary = `${profile.name} shows mixed fundamentals with ${bullishCount} bullish and ${bearishCount} bearish signals. `;
    summary += `Some areas need improvement but the company is fundamentally sound.`;
  } else {
    summary = `${profile.name} shows weak fundamentals with ${bearishCount} concerning signals. `;
    summary += `The company faces challenges in key areas that warrant caution.`;
  }

  return {
    totalScore: Number(totalScore.toFixed(2)),
    maxPossibleScore,
    percentageScore,
    grade,
    components: {
      valuation: valuationComponents,
      profitability: profitabilityComponents,
      growth: growthComponents,
      financialHealth: financialHealthComponents,
      efficiency: efficiencyComponents,
    },
    summary,
  };
}
