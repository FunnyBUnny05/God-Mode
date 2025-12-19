// Conviction Scoring System - Combines Fundamental & Technical Analysis
import { ConvictionScore, FundamentalData, PriceData, TechnicalIndicators } from '../types';
import { analyzeFundamentals } from './fundamental';
import { analyzeTechnicals } from './technical';

interface AnalysisResult {
  convictionScore: ConvictionScore;
  fundamentalScore: ReturnType<typeof analyzeFundamentals>;
  technicalScore: ReturnType<typeof analyzeTechnicals>;
}

// Determine rating based on score
function getConvictionRating(score: number): ConvictionScore['rating'] {
  if (score >= 80) return 'STRONG BUY';
  if (score >= 65) return 'BUY';
  if (score >= 45) return 'HOLD';
  if (score >= 30) return 'SELL';
  return 'STRONG SELL';
}

// Generate confidence level
function getConfidence(
  fundamentalScore: number,
  technicalScore: number,
  signalAlignment: number
): 'HIGH' | 'MEDIUM' | 'LOW' {
  // High confidence when both analyses agree strongly
  const scoreDiff = Math.abs(fundamentalScore - technicalScore);

  if (scoreDiff < 15 && signalAlignment > 0.6) {
    return 'HIGH';
  } else if (scoreDiff < 25 && signalAlignment > 0.4) {
    return 'MEDIUM';
  }
  return 'LOW';
}

// Calculate signal alignment (how many signals agree on direction)
function calculateSignalAlignment(
  fundamentalSignals: string[],
  technicalSignals: string[]
): number {
  let bullishCount = 0;
  let bearishCount = 0;

  const allSignals = [...fundamentalSignals, ...technicalSignals];

  const bullishKeywords = ['growth', 'strong', 'high', 'excellent', 'attractive', 'bullish', 'golden', 'above'];
  const bearishKeywords = ['warning', 'negative', 'declining', 'bearish', 'death', 'concerns', 'weak', 'below'];

  for (const signal of allSignals) {
    const signalLower = signal.toLowerCase();
    if (bullishKeywords.some(k => signalLower.includes(k))) bullishCount++;
    if (bearishKeywords.some(k => signalLower.includes(k))) bearishCount++;
  }

  const total = bullishCount + bearishCount;
  if (total === 0) return 0.5;

  // Return alignment strength (how dominant one side is)
  return Math.abs(bullishCount - bearishCount) / total;
}

// Generate summary narrative
function generateNarrative(
  ticker: string,
  rating: ConvictionScore['rating'],
  fundamentalScore: number,
  technicalScore: number,
  fundamentalSignals: string[],
  technicalSignals: string[]
): string {
  const fundamentalStrength = fundamentalScore >= 70 ? 'strong' :
                               fundamentalScore >= 50 ? 'moderate' : 'weak';
  const technicalStrength = technicalScore >= 70 ? 'strong' :
                            technicalScore >= 50 ? 'moderate' : 'weak';

  let narrative = `${ticker} shows ${fundamentalStrength} fundamentals and ${technicalStrength} technical setup. `;

  // Add key highlights
  const keyBullish = [...fundamentalSignals, ...technicalSignals]
    .filter(s => !s.toLowerCase().includes('warning'))
    .slice(0, 2);
  const keyBearish = [...fundamentalSignals, ...technicalSignals]
    .filter(s => s.toLowerCase().includes('warning') || s.toLowerCase().includes('negative'))
    .slice(0, 2);

  if (keyBullish.length > 0) {
    narrative += `Positives: ${keyBullish.join(', ')}. `;
  }

  if (keyBearish.length > 0) {
    narrative += `Risks: ${keyBearish.join(', ')}. `;
  }

  // Add rating-specific guidance
  switch (rating) {
    case 'STRONG BUY':
      narrative += 'Strong conviction for long positions with favorable risk/reward.';
      break;
    case 'BUY':
      narrative += 'Favorable setup for accumulation on pullbacks.';
      break;
    case 'HOLD':
      narrative += 'Wait for clearer signals before establishing new positions.';
      break;
    case 'SELL':
      narrative += 'Consider reducing exposure or implementing protective stops.';
      break;
    case 'STRONG SELL':
      narrative += 'Avoid or exit positions. High risk of further downside.';
      break;
  }

  return narrative;
}

// Main scoring function
export function calculateConvictionScore(
  ticker: string,
  fundamentalData: FundamentalData,
  priceData: PriceData,
  indicators: TechnicalIndicators
): AnalysisResult {
  // Run analyses
  const fundamentalResult = analyzeFundamentals(fundamentalData);
  const technicalResult = analyzeTechnicals(priceData, indicators);

  // Calculate weighted combined score
  // Fundamentals: 55%, Technicals: 45%
  const combinedScore = Math.round(
    fundamentalResult.total * 0.55 +
    technicalResult.total * 0.45
  );

  // Calculate signal alignment
  const alignment = calculateSignalAlignment(
    fundamentalResult.signals,
    technicalResult.signals
  );

  // Determine rating and confidence
  const rating = getConvictionRating(combinedScore);
  const confidence = getConfidence(
    fundamentalResult.total,
    technicalResult.total,
    alignment
  );

  // Generate narrative
  const narrative = generateNarrative(
    ticker,
    rating,
    fundamentalResult.total,
    technicalResult.total,
    fundamentalResult.signals,
    technicalResult.signals
  );

  // Combine all signals
  const signals = [
    ...fundamentalResult.signals.map(s => `[F] ${s}`),
    ...technicalResult.signals.map(s => `[T] ${s}`),
  ];

  const convictionScore: ConvictionScore = {
    overall: combinedScore,
    fundamental: fundamentalResult.total,
    technical: technicalResult.total,
    rating,
    confidence,
    signals,
    narrative,
  };

  return {
    convictionScore,
    fundamentalScore: fundamentalResult,
    technicalScore: technicalResult,
  };
}

// Quick analysis for watchlist
export function quickScore(
  fundamentalData: FundamentalData,
  priceData: PriceData,
  indicators: TechnicalIndicators
): { score: number; rating: ConvictionScore['rating'] } {
  const fundamentalResult = analyzeFundamentals(fundamentalData);
  const technicalResult = analyzeTechnicals(priceData, indicators);

  const score = Math.round(
    fundamentalResult.total * 0.55 +
    technicalResult.total * 0.45
  );

  return {
    score,
    rating: getConvictionRating(score),
  };
}
