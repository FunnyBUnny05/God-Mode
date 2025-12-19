// ============================================
// PHOENIX ANALYZER
// ============================================
// Identifies crashed stocks with recovery potential
// Uses 5 gates to filter out value traps
// Only for stocks that have fallen 40%+ from highs
// ============================================

import {
  PhoenixAnalysis,
  PhoenixGate,
  FundamentalData,
  TechnicalIndicators,
  PriceData,
  OHLCV,
} from '../types';

// -------------------- CONFIGURATION --------------------

// Minimum crash threshold to be considered a Phoenix candidate
const MIN_CRASH_PERCENT = 40;

// -------------------- HELPER FUNCTIONS --------------------

/**
 * Find the peak price and crash date
 */
function findCrashDetails(
  historicalPrices: OHLCV[],
  currentPrice: number
): { peakPrice: number; crashDepth: number; crashDate: string; peakDate: string } {
  let peakPrice = 0;
  let peakDate = '';

  // Find the 52-week (or available) high
  const lookbackPeriod = Math.min(252, historicalPrices.length);
  const recentPrices = historicalPrices.slice(-lookbackPeriod);

  for (const bar of recentPrices) {
    if (bar.high > peakPrice) {
      peakPrice = bar.high;
      peakDate = bar.date;
    }
  }

  const crashDepth = ((peakPrice - currentPrice) / peakPrice) * 100;

  // Find when crash started (first significant drop from peak)
  let crashDate = peakDate;
  for (const bar of recentPrices) {
    if (bar.date > peakDate) {
      const dropFromPeak = ((peakPrice - bar.close) / peakPrice) * 100;
      if (dropFromPeak > 20) {
        crashDate = bar.date;
        break;
      }
    }
  }

  return {
    peakPrice,
    crashDepth: Number(crashDepth.toFixed(2)),
    crashDate,
    peakDate,
  };
}

// -------------------- GATE 1: SURVIVAL --------------------

/**
 * Can the company survive the next 12-24 months?
 */
function checkSurvivalGate(fundamentalData: FundamentalData): PhoenixGate {
  const { ratios, balanceSheets, cashFlowStatements } = fundamentalData;
  const checks: PhoenixGate['checks'] = [];
  let passedChecks = 0;

  // Check 1: Current Ratio > 1 (can pay short-term bills)
  const currentRatioPass = ratios.currentRatio >= 1;
  if (currentRatioPass) passedChecks++;
  checks.push({
    name: 'Current Ratio',
    passed: currentRatioPass,
    value: ratios.currentRatio,
    threshold: 1,
    reason: currentRatioPass
      ? 'Can cover short-term obligations'
      : 'May struggle to pay short-term bills',
  });

  // Check 2: Cash > 1 year of cash burn (if losing money)
  const recentCashFlow = cashFlowStatements[0]?.operatingCashFlow || 0;
  const cash = balanceSheets[0]?.cash || 0;
  const quarterlyBurn = recentCashFlow < 0 ? Math.abs(recentCashFlow) : 0;
  const yearlyBurn = quarterlyBurn * 4;
  const cashRunway = yearlyBurn > 0 ? cash / yearlyBurn : 999;
  const cashRunwayPass = cashRunway >= 1 || recentCashFlow >= 0;
  if (cashRunwayPass) passedChecks++;
  checks.push({
    name: 'Cash Runway',
    passed: cashRunwayPass,
    value: recentCashFlow >= 0 ? 'Cash flow positive' : `${cashRunway.toFixed(1)} years`,
    threshold: '1 year minimum',
    reason: cashRunwayPass
      ? 'Sufficient cash to weather downturn'
      : 'Cash burn rate is concerning',
  });

  // Check 3: Interest Coverage > 1.5 (can pay interest)
  const interestCoveragePass = ratios.interestCoverage >= 1.5;
  if (interestCoveragePass) passedChecks++;
  checks.push({
    name: 'Interest Coverage',
    passed: interestCoveragePass,
    value: ratios.interestCoverage,
    threshold: 1.5,
    reason: interestCoveragePass
      ? 'Can service debt obligations'
      : 'Debt servicing at risk',
  });

  // Check 4: Debt to Assets < 0.7 (not overleveraged)
  const debtAssetsPass = ratios.debtToAssets < 0.7;
  if (debtAssetsPass) passedChecks++;
  checks.push({
    name: 'Debt to Assets',
    passed: debtAssetsPass,
    value: ratios.debtToAssets,
    threshold: 0.7,
    reason: debtAssetsPass
      ? 'Manageable debt levels'
      : 'High debt burden',
  });

  const score = (passedChecks / 4) * 100;

  return {
    name: 'Survival Gate',
    passed: passedChecks >= 3,
    score,
    maxScore: 100,
    checks,
  };
}

// -------------------- GATE 2: QUALITY (PRE-CRASH) --------------------

/**
 * Was this a quality business before the crash?
 */
function checkQualityGate(fundamentalData: FundamentalData): PhoenixGate {
  const { ratios, incomeStatements } = fundamentalData;
  const checks: PhoenixGate['checks'] = [];
  let passedChecks = 0;

  // Check 1: Historical ROE > 12%
  const roePass = ratios.roe >= 12;
  if (roePass) passedChecks++;
  checks.push({
    name: 'ROE',
    passed: roePass,
    value: ratios.roe,
    threshold: 12,
    reason: roePass
      ? 'Historically profitable business'
      : 'Below-average profitability',
  });

  // Check 2: Gross Margin > 25%
  const grossMarginPass = ratios.grossMargin >= 25;
  if (grossMarginPass) passedChecks++;
  checks.push({
    name: 'Gross Margin',
    passed: grossMarginPass,
    value: ratios.grossMargin,
    threshold: 25,
    reason: grossMarginPass
      ? 'Competitive moat via pricing power'
      : 'Commodity-like margins',
  });

  // Check 3: Was profitable in past (check older income statements)
  const historicalProfits = incomeStatements.slice(4, 8);
  const wasProfitable = historicalProfits.some((stmt) => stmt.netIncome > 0);
  if (wasProfitable) passedChecks++;
  checks.push({
    name: 'Historical Profitability',
    passed: wasProfitable,
    value: wasProfitable ? 'Yes' : 'No',
    threshold: 'Was profitable',
    reason: wasProfitable
      ? 'Proven ability to generate profits'
      : 'Never been consistently profitable',
  });

  // Check 4: Revenue wasn't declining before crash
  const olderRevenue = incomeStatements[8]?.revenue || 0;
  const precrashRevenue = incomeStatements[4]?.revenue || 0;
  const revenueGrowth = olderRevenue > 0
    ? ((precrashRevenue - olderRevenue) / olderRevenue) * 100
    : 0;
  const revenuePass = revenueGrowth > -5;
  if (revenuePass) passedChecks++;
  checks.push({
    name: 'Pre-Crash Revenue Trend',
    passed: revenuePass,
    value: `${revenueGrowth.toFixed(1)}%`,
    threshold: '> -5%',
    reason: revenuePass
      ? 'Revenue was stable/growing before crash'
      : 'Business was already declining',
  });

  const score = (passedChecks / 4) * 100;

  return {
    name: 'Quality Gate',
    passed: passedChecks >= 3,
    score,
    maxScore: 100,
    checks,
  };
}

// -------------------- GATE 3: VALUE TRAP CHECK --------------------

/**
 * Is this a value trap? Check if problems are fixable
 */
function checkValueTrapGate(
  fundamentalData: FundamentalData,
  crashDepth: number
): PhoenixGate {
  const { ratios, incomeStatements } = fundamentalData;
  const checks: PhoenixGate['checks'] = [];
  let passedChecks = 0;

  // Check 1: Recent revenue not collapsing (< -30%)
  const recentRevenue = incomeStatements[0]?.revenue || 0;
  const yearAgoRevenue = incomeStatements[4]?.revenue || 0;
  const revenueChange = yearAgoRevenue > 0
    ? ((recentRevenue - yearAgoRevenue) / yearAgoRevenue) * 100
    : 0;
  const revenueNotCollapsing = revenueChange > -30;
  if (revenueNotCollapsing) passedChecks++;
  checks.push({
    name: 'Revenue Not Collapsing',
    passed: revenueNotCollapsing,
    value: `${revenueChange.toFixed(1)}%`,
    threshold: '> -30%',
    reason: revenueNotCollapsing
      ? 'Core business still generating revenue'
      : 'Revenue collapse indicates structural problems',
  });

  // Check 2: Not a secular decline (industry still relevant)
  // Proxy: Look at operating margin trend
  const recentOpMargin = incomeStatements[0]?.operatingIncomeRatio || 0;
  const olderOpMargin = incomeStatements[8]?.operatingIncomeRatio || 0;
  const marginTrend = recentOpMargin - olderOpMargin;
  const marginNotCrashing = marginTrend > -0.15;
  if (marginNotCrashing) passedChecks++;
  checks.push({
    name: 'Margin Stability',
    passed: marginNotCrashing,
    value: `${(marginTrend * 100).toFixed(1)}% change`,
    threshold: '> -15% decline',
    reason: marginNotCrashing
      ? 'Margins relatively stable'
      : 'Significant margin compression',
  });

  // Check 3: Crash seems overdone (crash > 2x revenue decline)
  const crashToRevenueRatio = revenueChange !== 0
    ? crashDepth / Math.abs(revenueChange)
    : crashDepth / 10; // If no revenue change, use arbitrary ratio
  const seemsOverdone = crashToRevenueRatio > 1.5;
  if (seemsOverdone) passedChecks++;
  checks.push({
    name: 'Crash Overdone',
    passed: seemsOverdone,
    value: `${crashToRevenueRatio.toFixed(1)}x`,
    threshold: '> 1.5x',
    reason: seemsOverdone
      ? 'Stock price dropped more than fundamentals warrant'
      : 'Crash may be justified by fundamentals',
  });

  // Check 4: Not a fraud/accounting issue (proxy: consistent margins)
  const marginVariance = Math.abs(recentOpMargin - olderOpMargin);
  const seemsLegitimate = marginVariance < 0.3;
  if (seemsLegitimate) passedChecks++;
  checks.push({
    name: 'No Fraud Signals',
    passed: seemsLegitimate,
    value: seemsLegitimate ? 'Pass' : 'Warning',
    threshold: 'Consistent financials',
    reason: seemsLegitimate
      ? 'Financials appear consistent'
      : 'Large swings may indicate accounting issues',
  });

  const score = (passedChecks / 4) * 100;

  return {
    name: 'Value Trap Gate',
    passed: passedChecks >= 3,
    score,
    maxScore: 100,
    checks,
  };
}

// -------------------- GATE 4: PHOENIX SIGNALS --------------------

/**
 * Are there early signs of recovery?
 */
function checkPhoenixSignalsGate(
  indicators: TechnicalIndicators,
  priceData: PriceData
): PhoenixGate {
  const checks: PhoenixGate['checks'] = [];
  let passedChecks = 0;

  // Check 1: Price stabilizing (above 10 EMA)
  const priceAbove10EMA = priceData.currentPrice > indicators.ema10;
  if (priceAbove10EMA) passedChecks++;
  checks.push({
    name: 'Price Above 10 EMA',
    passed: priceAbove10EMA,
    value: priceData.currentPrice,
    threshold: indicators.ema10,
    reason: priceAbove10EMA
      ? 'Short-term trend turning positive'
      : 'Still in downtrend',
  });

  // Check 2: RSI recovering from oversold
  const rsiRecovering = indicators.rsi14 > 35 && indicators.rsi14 < 60;
  if (rsiRecovering) passedChecks++;
  checks.push({
    name: 'RSI Recovering',
    passed: rsiRecovering,
    value: indicators.rsi14,
    threshold: '35-60 range',
    reason: rsiRecovering
      ? 'Momentum recovering from oversold'
      : indicators.rsi14 < 35 ? 'Still oversold' : 'May be overbought',
  });

  // Check 3: Volume increasing (accumulation)
  const volumeIncreasing = indicators.volumeRatio > 1.2 || indicators.obvTrend === 'bullish';
  if (volumeIncreasing) passedChecks++;
  checks.push({
    name: 'Accumulation Signs',
    passed: volumeIncreasing,
    value: indicators.obvTrend,
    threshold: 'Bullish or high volume',
    reason: volumeIncreasing
      ? 'Smart money may be accumulating'
      : 'No clear accumulation yet',
  });

  // Check 4: MACD improving
  const macdImproving = indicators.macd.histogram > indicators.macd.histogram * 0.8 || // Histogram less negative
                        indicators.macd.macdLine > indicators.macd.signalLine;
  if (macdImproving) passedChecks++;
  checks.push({
    name: 'MACD Improving',
    passed: macdImproving,
    value: indicators.macd.histogram.toFixed(4),
    threshold: 'Rising or positive',
    reason: macdImproving
      ? 'Momentum indicators turning positive'
      : 'Momentum still negative',
  });

  const score = (passedChecks / 4) * 100;

  return {
    name: 'Phoenix Signals Gate',
    passed: passedChecks >= 2, // More lenient - early signals are weak
    score,
    maxScore: 100,
    checks,
  };
}

// -------------------- GATE 5: CATALYST --------------------

/**
 * Is there a potential catalyst for recovery?
 * Note: This is a simplified version - real implementation would need news/events data
 */
function checkCatalystGate(
  fundamentalData: FundamentalData,
  indicators: TechnicalIndicators
): PhoenixGate {
  const { ratios, incomeStatements, profile } = fundamentalData;
  const checks: PhoenixGate['checks'] = [];
  let passedChecks = 0;

  // Check 1: Recent quarter showed improvement
  const recentQuarter = incomeStatements[0];
  const prevQuarter = incomeStatements[1];
  const quarterOverQuarter = prevQuarter?.revenue > 0
    ? ((recentQuarter.revenue - prevQuarter.revenue) / prevQuarter.revenue) * 100
    : 0;
  const qoqImproving = quarterOverQuarter > 0;
  if (qoqImproving) passedChecks++;
  checks.push({
    name: 'Q/Q Revenue Improvement',
    passed: qoqImproving,
    value: `${quarterOverQuarter.toFixed(1)}%`,
    threshold: '> 0%',
    reason: qoqImproving
      ? 'Sequential improvement in revenue'
      : 'Revenue still declining sequentially',
  });

  // Check 2: Margins improving
  const marginImproving = recentQuarter.netIncomeRatio > (prevQuarter?.netIncomeRatio || 0);
  if (marginImproving) passedChecks++;
  checks.push({
    name: 'Margin Improvement',
    passed: marginImproving,
    value: marginImproving ? 'Improving' : 'Declining',
    threshold: 'Q/Q improvement',
    reason: marginImproving
      ? 'Profitability recovering'
      : 'Margins still under pressure',
  });

  // Check 3: Sector tailwind (simplified check)
  const growthSectors = ['Technology', 'Healthcare', 'Communication Services'];
  const sectorTailwind = growthSectors.includes(profile.sector);
  if (sectorTailwind) passedChecks++;
  checks.push({
    name: 'Sector Tailwind',
    passed: sectorTailwind,
    value: profile.sector,
    threshold: 'Growth sector',
    reason: sectorTailwind
      ? 'In sector with secular tailwinds'
      : 'Sector may face headwinds',
  });

  // Check 4: Valuation attractive enough to attract buyers
  const valuationAttractive = ratios.peRatio < 20 || ratios.pbRatio < 2;
  if (valuationAttractive) passedChecks++;
  checks.push({
    name: 'Attractive Valuation',
    passed: valuationAttractive,
    value: `P/E: ${ratios.peRatio.toFixed(1)}, P/B: ${ratios.pbRatio.toFixed(1)}`,
    threshold: 'P/E < 20 or P/B < 2',
    reason: valuationAttractive
      ? 'Valuation may attract value investors'
      : 'Valuation not compelling enough',
  });

  const score = (passedChecks / 4) * 100;

  return {
    name: 'Catalyst Gate',
    passed: passedChecks >= 2,
    score,
    maxScore: 100,
    checks,
  };
}

// -------------------- MAIN EXPORT --------------------

/**
 * Perform complete Phoenix analysis
 */
export function analyzePhoenixCandidate(
  priceData: PriceData,
  fundamentalData: FundamentalData,
  indicators: TechnicalIndicators
): PhoenixAnalysis {
  // First check if this qualifies as a crashed stock
  const crashDetails = findCrashDetails(
    priceData.historicalPrices,
    priceData.currentPrice
  );

  // If not crashed enough, return early
  if (crashDetails.crashDepth < MIN_CRASH_PERCENT) {
    return {
      isPhoenixCandidate: false,
      crashDepth: crashDetails.crashDepth,
      crashDate: crashDetails.crashDate,
      gatesPassed: 0,
      totalGates: 5,
      gates: {
        survival: {
          name: 'Survival Gate',
          passed: false,
          score: 0,
          maxScore: 100,
          checks: [{
            name: 'Crash Threshold',
            passed: false,
            value: crashDetails.crashDepth,
            threshold: MIN_CRASH_PERCENT,
            reason: `Stock only down ${crashDetails.crashDepth.toFixed(1)}% - not a Phoenix candidate`,
          }],
        },
        quality: { name: 'Quality Gate', passed: false, score: 0, maxScore: 100, checks: [] },
        valueTrap: { name: 'Value Trap Gate', passed: false, score: 0, maxScore: 100, checks: [] },
        phoenixSignals: { name: 'Phoenix Signals Gate', passed: false, score: 0, maxScore: 100, checks: [] },
        catalyst: { name: 'Catalyst Gate', passed: false, score: 0, maxScore: 100, checks: [] },
      },
      recoveryPotential: 'NONE',
      riskRewardRatio: 0,
      recommendation: 'Not a Phoenix candidate - stock has not crashed enough (minimum 40% drop required)',
    };
  }

  // Run all gates
  const survivalGate = checkSurvivalGate(fundamentalData);
  const qualityGate = checkQualityGate(fundamentalData);
  const valueTrapGate = checkValueTrapGate(fundamentalData, crashDetails.crashDepth);
  const phoenixSignalsGate = checkPhoenixSignalsGate(indicators, priceData);
  const catalystGate = checkCatalystGate(fundamentalData, indicators);

  // Count passed gates
  const gates = [survivalGate, qualityGate, valueTrapGate, phoenixSignalsGate, catalystGate];
  const gatesPassed = gates.filter((g) => g.passed).length;

  // Determine recovery potential
  let recoveryPotential: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' = 'NONE';
  if (gatesPassed >= 4) {
    recoveryPotential = 'HIGH';
  } else if (gatesPassed >= 3) {
    recoveryPotential = 'MEDIUM';
  } else if (gatesPassed >= 2) {
    recoveryPotential = 'LOW';
  }

  // Calculate risk/reward ratio
  // Potential upside: back to pre-crash levels
  // Risk: further 30% decline
  const potentialUpside = (crashDetails.peakPrice / priceData.currentPrice - 1) * 100;
  const potentialDownside = 30; // Assume max 30% further downside
  const riskRewardRatio = potentialUpside / potentialDownside;

  // Generate recommendation
  let recommendation = '';
  if (gatesPassed >= 4) {
    recommendation = `STRONG PHOENIX CANDIDATE: Passed ${gatesPassed}/5 gates. `;
    recommendation += `Potential ${potentialUpside.toFixed(0)}% upside to prior highs. `;
    recommendation += 'Consider accumulating with tight risk management.';
  } else if (gatesPassed >= 3) {
    recommendation = `MODERATE PHOENIX CANDIDATE: Passed ${gatesPassed}/5 gates. `;
    recommendation += 'Some recovery potential but significant risks remain. ';
    recommendation += 'Consider small speculative position only.';
  } else if (gatesPassed >= 2) {
    recommendation = `WEAK PHOENIX CANDIDATE: Only passed ${gatesPassed}/5 gates. `;
    recommendation += 'High risk of being a value trap. ';
    recommendation += 'Wait for more gates to pass before considering.';
  } else {
    recommendation = `NOT RECOMMENDED: Only passed ${gatesPassed}/5 gates. `;
    recommendation += 'High probability of being a value trap or facing permanent impairment. ';
    recommendation += 'Avoid or wait for significant improvement.';
  }

  return {
    isPhoenixCandidate: gatesPassed >= 3,
    crashDepth: crashDetails.crashDepth,
    crashDate: crashDetails.crashDate,
    gatesPassed,
    totalGates: 5,
    gates: {
      survival: survivalGate,
      quality: qualityGate,
      valueTrap: valueTrapGate,
      phoenixSignals: phoenixSignalsGate,
      catalyst: catalystGate,
    },
    recoveryPotential,
    riskRewardRatio: Number(riskRewardRatio.toFixed(2)),
    recommendation,
  };
}
