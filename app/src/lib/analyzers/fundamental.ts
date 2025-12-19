// Fundamental Analysis with Sector-Adjusted Scoring
import { FundamentalData, KeyRatios, SECTOR_BENCHMARKS } from '../types';

interface FundamentalScore {
  total: number;
  breakdown: {
    valuation: number;
    profitability: number;
    growth: number;
    health: number;
  };
  signals: string[];
}

// Valuation scoring (lower is better for P/E, P/B, P/S)
function scoreValuation(ratios: KeyRatios, benchmark: typeof SECTOR_BENCHMARKS.Technology): number {
  const scores: number[] = [];

  // P/E Ratio (lower is better, but not too low)
  if (ratios.peRatio > 0 && ratios.peRatio < 100) {
    const peScore = ratios.peRatio <= benchmark.peRatio * 0.8 ? 85 :
                    ratios.peRatio <= benchmark.peRatio ? 70 :
                    ratios.peRatio <= benchmark.peRatio * 1.5 ? 50 : 30;
    scores.push(peScore);
  }

  // PEG Ratio (closer to 1 is ideal)
  if (ratios.pegRatio > 0) {
    const pegScore = ratios.pegRatio <= 1 ? 90 :
                     ratios.pegRatio <= 1.5 ? 75 :
                     ratios.pegRatio <= 2 ? 55 : 35;
    scores.push(pegScore);
  }

  // P/B Ratio
  if (ratios.pbRatio > 0) {
    const pbScore = ratios.pbRatio <= benchmark.pbRatio * 0.7 ? 80 :
                    ratios.pbRatio <= benchmark.pbRatio ? 65 :
                    ratios.pbRatio <= benchmark.pbRatio * 1.5 ? 45 : 30;
    scores.push(pbScore);
  }

  // EV/EBITDA
  if (ratios.evToEbitda > 0) {
    const evScore = ratios.evToEbitda <= 12 ? 80 :
                    ratios.evToEbitda <= 18 ? 65 :
                    ratios.evToEbitda <= 25 ? 45 : 30;
    scores.push(evScore);
  }

  return scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 50;
}

// Profitability scoring (higher is better)
function scoreProfitability(ratios: KeyRatios, benchmark: typeof SECTOR_BENCHMARKS.Technology): number {
  const scores: number[] = [];

  // Gross Margin
  if (ratios.grossMargin > 0) {
    const gmScore = ratios.grossMargin >= benchmark.grossMargin * 1.2 ? 90 :
                    ratios.grossMargin >= benchmark.grossMargin ? 70 :
                    ratios.grossMargin >= benchmark.grossMargin * 0.7 ? 50 : 30;
    scores.push(gmScore);
  }

  // Operating Margin
  if (ratios.operatingMargin > 0) {
    const omScore = ratios.operatingMargin >= benchmark.operatingMargin * 1.2 ? 90 :
                    ratios.operatingMargin >= benchmark.operatingMargin ? 70 :
                    ratios.operatingMargin >= benchmark.operatingMargin * 0.7 ? 50 : 30;
    scores.push(omScore);
  }

  // Net Margin
  if (ratios.netMargin > 0) {
    const nmScore = ratios.netMargin >= benchmark.netMargin * 1.2 ? 90 :
                    ratios.netMargin >= benchmark.netMargin ? 70 :
                    ratios.netMargin >= benchmark.netMargin * 0.7 ? 50 : 30;
    scores.push(nmScore);
  }

  // ROE
  if (ratios.roe > 0) {
    const roeScore = ratios.roe >= 25 ? 90 :
                     ratios.roe >= 15 ? 75 :
                     ratios.roe >= 10 ? 55 : 35;
    scores.push(roeScore);
  }

  // ROIC
  if (ratios.roic > 0) {
    const roicScore = ratios.roic >= 20 ? 90 :
                      ratios.roic >= 12 ? 75 :
                      ratios.roic >= 8 ? 55 : 35;
    scores.push(roicScore);
  }

  return scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 50;
}

// Growth scoring
function scoreGrowth(ratios: KeyRatios): number {
  const scores: number[] = [];

  // Revenue Growth
  const revScore = ratios.revenueGrowth >= 25 ? 95 :
                   ratios.revenueGrowth >= 15 ? 80 :
                   ratios.revenueGrowth >= 8 ? 65 :
                   ratios.revenueGrowth >= 0 ? 50 : 30;
  scores.push(revScore);

  // EPS Growth
  const epsScore = ratios.epsGrowth >= 30 ? 95 :
                   ratios.epsGrowth >= 15 ? 80 :
                   ratios.epsGrowth >= 5 ? 65 :
                   ratios.epsGrowth >= 0 ? 50 : 25;
  scores.push(epsScore);

  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// Financial Health scoring
function scoreHealth(ratios: KeyRatios): number {
  const scores: number[] = [];

  // Current Ratio (ideal 1.5-3)
  const currentScore = ratios.currentRatio >= 1.5 && ratios.currentRatio <= 3 ? 85 :
                       ratios.currentRatio >= 1 && ratios.currentRatio < 1.5 ? 65 :
                       ratios.currentRatio > 3 ? 70 : 40;
  scores.push(currentScore);

  // Quick Ratio
  const quickScore = ratios.quickRatio >= 1 ? 85 :
                     ratios.quickRatio >= 0.7 ? 65 : 40;
  scores.push(quickScore);

  // Debt to Equity (lower is better)
  const deScore = ratios.debtToEquity <= 0.3 ? 90 :
                  ratios.debtToEquity <= 0.6 ? 75 :
                  ratios.debtToEquity <= 1 ? 60 :
                  ratios.debtToEquity <= 2 ? 45 : 25;
  scores.push(deScore);

  // Interest Coverage (higher is better)
  const icScore = ratios.interestCoverage >= 15 ? 90 :
                  ratios.interestCoverage >= 8 ? 75 :
                  ratios.interestCoverage >= 4 ? 55 : 30;
  scores.push(icScore);

  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// Generate fundamental signals
function generateSignals(ratios: KeyRatios, benchmark: typeof SECTOR_BENCHMARKS.Technology): string[] {
  const signals: string[] = [];

  // Valuation signals
  if (ratios.pegRatio <= 1) signals.push('Attractive PEG ratio (< 1)');
  if (ratios.peRatio <= benchmark.peRatio * 0.7) signals.push('Undervalued vs sector P/E');
  if (ratios.peRatio > benchmark.peRatio * 1.5) signals.push('Premium valuation vs sector');

  // Profitability signals
  if (ratios.grossMargin >= benchmark.grossMargin * 1.2) signals.push('Superior gross margins');
  if (ratios.netMargin >= 20) signals.push('Excellent net margin (> 20%)');
  if (ratios.roe >= 25) signals.push('High ROE (> 25%)');
  if (ratios.roic >= 20) signals.push('Strong capital efficiency');

  // Growth signals
  if (ratios.revenueGrowth >= 25) signals.push('High revenue growth (> 25%)');
  if (ratios.epsGrowth >= 30) signals.push('Strong EPS growth (> 30%)');
  if (ratios.epsGrowth < 0) signals.push('Warning: Negative EPS growth');

  // Health signals
  if (ratios.debtToEquity <= 0.3) signals.push('Low leverage');
  if (ratios.debtToEquity > 1.5) signals.push('Warning: High debt levels');
  if (ratios.currentRatio < 1) signals.push('Warning: Liquidity concerns');
  if (ratios.interestCoverage >= 20) signals.push('Excellent interest coverage');

  // Dividend signals
  if (ratios.dividendYield >= 2) signals.push(`Dividend yield: ${ratios.dividendYield.toFixed(1)}%`);

  return signals;
}

// Main fundamental analysis function
export function analyzeFundamentals(data: FundamentalData): FundamentalScore {
  const { profile, ratios } = data;

  // Get sector benchmark (default to Technology if not found)
  const sectorKey = profile.sector.replace(' ', '') as keyof typeof SECTOR_BENCHMARKS;
  const benchmark = SECTOR_BENCHMARKS[sectorKey] || SECTOR_BENCHMARKS.Technology;

  // Calculate component scores
  const valuation = scoreValuation(ratios, benchmark);
  const profitability = scoreProfitability(ratios, benchmark);
  const growth = scoreGrowth(ratios);
  const health = scoreHealth(ratios);

  // Weight the scores (profitability and growth weighted higher)
  const total = (
    valuation * 0.25 +
    profitability * 0.30 +
    growth * 0.25 +
    health * 0.20
  );

  // Generate signals
  const signals = generateSignals(ratios, benchmark);

  return {
    total: Math.round(total),
    breakdown: {
      valuation: Math.round(valuation),
      profitability: Math.round(profitability),
      growth: Math.round(growth),
      health: Math.round(health),
    },
    signals,
  };
}
