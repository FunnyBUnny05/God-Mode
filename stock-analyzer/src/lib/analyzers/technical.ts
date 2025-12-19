// ============================================
// IMPROVED TECHNICAL SCORING SYSTEM
// ============================================
// Scores a stock's technical setup using multiple timeframes
// Key improvements:
// 1. Multi-timeframe analysis (daily, weekly, monthly)
// 2. Trend confirmation across indicators
// 3. Volume confirmation
// 4. Risk-adjusted signals
// 5. Support/Resistance analysis
// ============================================

import {
  OHLCV,
  TechnicalIndicators,
  TechnicalScore,
  ScoreComponent,
} from '../types';

// -------------------- SCORING WEIGHTS --------------------

const CATEGORY_WEIGHTS = {
  trend: 0.30,       // Is it in an uptrend or downtrend?
  momentum: 0.25,    // Is momentum bullish or bearish?
  volatility: 0.15,  // Is volatility favorable for entry?
  volume: 0.15,      // Is volume confirming the move?
  priceAction: 0.15, // Price relative to key levels
};

// -------------------- HELPER FUNCTIONS --------------------

/**
 * Determine signal based on score
 */
function getSignal(score: number): 'bullish' | 'bearish' | 'neutral' {
  if (score >= 65) return 'bullish';
  if (score <= 35) return 'bearish';
  return 'neutral';
}

/**
 * Calculate where price is in its 52-week range
 */
function calculateRangePosition(
  currentPrice: number,
  low52Week: number,
  high52Week: number
): number {
  if (high52Week === low52Week) return 50;
  return ((currentPrice - low52Week) / (high52Week - low52Week)) * 100;
}

// -------------------- TREND SCORING --------------------

function scoreTrend(
  indicators: TechnicalIndicators,
  currentPrice: number
): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Price vs 200 EMA (Primary trend)
  const priceVs200 = ((currentPrice - indicators.ema200) / indicators.ema200) * 100;
  let price200Score = 50;
  if (priceVs200 > 10) price200Score = 100;
  else if (priceVs200 > 5) price200Score = 85;
  else if (priceVs200 > 0) price200Score = 70;
  else if (priceVs200 > -5) price200Score = 40;
  else if (priceVs200 > -10) price200Score = 25;
  else price200Score = 10;

  components.push({
    name: 'Price vs 200 EMA',
    value: Number(priceVs200.toFixed(2)),
    maxScore: 100,
    score: price200Score,
    weight: 0.35,
    weightedScore: price200Score * 0.35,
    signal: getSignal(price200Score),
    reason: priceVs200 > 0
      ? `Trading ${priceVs200.toFixed(1)}% above 200 EMA - UPTREND`
      : `Trading ${Math.abs(priceVs200).toFixed(1)}% below 200 EMA - DOWNTREND`,
  });

  // 50/200 EMA Cross (Golden/Death Cross)
  const ema50vs200 = ((indicators.ema50 - indicators.ema200) / indicators.ema200) * 100;
  let crossScore = 50;
  if (ema50vs200 > 5) crossScore = 100; // Strong golden cross
  else if (ema50vs200 > 0) crossScore = 80; // Golden cross
  else if (ema50vs200 > -5) crossScore = 30; // Death cross
  else crossScore = 10; // Strong death cross

  components.push({
    name: '50/200 EMA Cross',
    value: Number(ema50vs200.toFixed(2)),
    maxScore: 100,
    score: crossScore,
    weight: 0.30,
    weightedScore: crossScore * 0.30,
    signal: getSignal(crossScore),
    reason: ema50vs200 > 0 ? 'Golden Cross (Bullish)' : 'Death Cross (Bearish)',
  });

  // Short-term trend (10/20 EMA)
  const shortTermTrend = ((indicators.ema10 - indicators.ema20) / indicators.ema20) * 100;
  let shortTermScore = 50;
  if (shortTermTrend > 2) shortTermScore = 90;
  else if (shortTermTrend > 0) shortTermScore = 70;
  else if (shortTermTrend > -2) shortTermScore = 40;
  else shortTermScore = 20;

  components.push({
    name: 'Short-term Trend',
    value: Number(shortTermTrend.toFixed(2)),
    maxScore: 100,
    score: shortTermScore,
    weight: 0.20,
    weightedScore: shortTermScore * 0.20,
    signal: getSignal(shortTermScore),
    reason: shortTermTrend > 0 ? 'Short-term uptrend' : 'Short-term downtrend',
  });

  // ADX Trend Strength
  let adxScore = 50;
  if (indicators.adx > 40) adxScore = 90; // Strong trend
  else if (indicators.adx > 25) adxScore = 75; // Moderate trend
  else if (indicators.adx > 15) adxScore = 50; // Weak trend
  else adxScore = 30; // No trend (ranging)

  components.push({
    name: 'Trend Strength (ADX)',
    value: indicators.adx,
    maxScore: 100,
    score: adxScore,
    weight: 0.15,
    weightedScore: adxScore * 0.15,
    signal: indicators.adx > 25 ? 'bullish' : 'neutral',
    reason: `ADX at ${indicators.adx} - ${indicators.trendStrength} trend`,
  });

  return components;
}

// -------------------- MOMENTUM SCORING --------------------

function scoreMomentum(indicators: TechnicalIndicators): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // RSI Analysis
  let rsiScore = 50;
  let rsiReason = '';

  if (indicators.rsi14 > 80) {
    rsiScore = 20; // Extremely overbought
    rsiReason = 'Extremely overbought - expect pullback';
  } else if (indicators.rsi14 > 70) {
    rsiScore = 35; // Overbought
    rsiReason = 'Overbought - caution advised';
  } else if (indicators.rsi14 > 60) {
    rsiScore = 70; // Bullish but not extreme
    rsiReason = 'Bullish momentum';
  } else if (indicators.rsi14 > 40) {
    rsiScore = 50; // Neutral
    rsiReason = 'Neutral momentum';
  } else if (indicators.rsi14 > 30) {
    rsiScore = 65; // Oversold - potential bounce
    rsiReason = 'Approaching oversold - potential bounce';
  } else if (indicators.rsi14 > 20) {
    rsiScore = 80; // Oversold
    rsiReason = 'Oversold - bounce likely';
  } else {
    rsiScore = 90; // Extremely oversold
    rsiReason = 'Extremely oversold - high bounce potential';
  }

  components.push({
    name: 'RSI (14)',
    value: indicators.rsi14,
    maxScore: 100,
    score: rsiScore,
    weight: 0.35,
    weightedScore: rsiScore * 0.35,
    signal: getSignal(rsiScore),
    reason: rsiReason,
  });

  // MACD Analysis
  const { macdLine, signalLine, histogram } = indicators.macd;
  let macdScore = 50;
  let macdReason = '';

  if (macdLine > 0 && histogram > 0) {
    macdScore = 85;
    macdReason = 'MACD bullish with positive histogram';
  } else if (macdLine > signalLine && histogram > 0) {
    macdScore = 75;
    macdReason = 'MACD bullish crossover';
  } else if (macdLine > signalLine) {
    macdScore = 60;
    macdReason = 'MACD above signal but histogram weakening';
  } else if (macdLine < signalLine && histogram < 0) {
    macdScore = 25;
    macdReason = 'MACD bearish crossover';
  } else if (macdLine < 0 && histogram < 0) {
    macdScore = 15;
    macdReason = 'MACD bearish with negative histogram';
  } else {
    macdScore = 50;
    macdReason = 'MACD neutral';
  }

  components.push({
    name: 'MACD',
    value: histogram,
    maxScore: 100,
    score: macdScore,
    weight: 0.35,
    weightedScore: macdScore * 0.35,
    signal: getSignal(macdScore),
    reason: macdReason,
  });

  // Stochastic Analysis
  const { k, d } = indicators.stochastic;
  let stochScore = 50;
  let stochReason = '';

  if (k > 80 && d > 80) {
    stochScore = 30;
    stochReason = 'Stochastic overbought';
  } else if (k > 80 && k < d) {
    stochScore = 25;
    stochReason = 'Stochastic bearish divergence';
  } else if (k < 20 && d < 20) {
    stochScore = 75;
    stochReason = 'Stochastic oversold';
  } else if (k < 20 && k > d) {
    stochScore = 85;
    stochReason = 'Stochastic bullish divergence';
  } else if (k > d) {
    stochScore = 65;
    stochReason = 'Stochastic bullish crossover';
  } else {
    stochScore = 45;
    stochReason = 'Stochastic bearish crossover';
  }

  components.push({
    name: 'Stochastic',
    value: k,
    maxScore: 100,
    score: stochScore,
    weight: 0.30,
    weightedScore: stochScore * 0.30,
    signal: getSignal(stochScore),
    reason: stochReason,
  });

  return components;
}

// -------------------- VOLATILITY SCORING --------------------

function scoreVolatility(
  indicators: TechnicalIndicators,
  currentPrice: number
): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // ATR as percentage of price (lower is generally better for entry)
  const atrPercent = (indicators.atr14 / currentPrice) * 100;
  let atrScore = 50;

  if (atrPercent < 1) {
    atrScore = 90; // Very low volatility
  } else if (atrPercent < 2) {
    atrScore = 75; // Low volatility
  } else if (atrPercent < 3) {
    atrScore = 60; // Moderate volatility
  } else if (atrPercent < 5) {
    atrScore = 40; // High volatility
  } else {
    atrScore = 25; // Very high volatility
  }

  components.push({
    name: 'ATR Volatility',
    value: Number(atrPercent.toFixed(2)),
    maxScore: 100,
    score: atrScore,
    weight: 0.50,
    weightedScore: atrScore * 0.50,
    signal: atrPercent < 3 ? 'bullish' : 'bearish',
    reason: `Daily volatility at ${atrPercent.toFixed(1)}% - ${atrPercent < 2 ? 'Low risk' : atrPercent < 4 ? 'Moderate risk' : 'High risk'}`,
  });

  // Bollinger Band Position
  const bbPosition =
    ((currentPrice - indicators.bollingerBands.lower) /
      (indicators.bollingerBands.upper - indicators.bollingerBands.lower)) *
    100;

  let bbScore = 50;
  let bbReason = '';

  if (bbPosition > 100) {
    bbScore = 25;
    bbReason = 'Price above upper Bollinger Band - overbought';
  } else if (bbPosition > 80) {
    bbScore = 40;
    bbReason = 'Price near upper Bollinger Band';
  } else if (bbPosition < 0) {
    bbScore = 80;
    bbReason = 'Price below lower Bollinger Band - oversold';
  } else if (bbPosition < 20) {
    bbScore = 75;
    bbReason = 'Price near lower Bollinger Band';
  } else {
    bbScore = 60;
    bbReason = 'Price within normal Bollinger Band range';
  }

  components.push({
    name: 'Bollinger Position',
    value: Number(bbPosition.toFixed(2)),
    maxScore: 100,
    score: bbScore,
    weight: 0.50,
    weightedScore: bbScore * 0.50,
    signal: getSignal(bbScore),
    reason: bbReason,
  });

  return components;
}

// -------------------- VOLUME SCORING --------------------

function scoreVolume(indicators: TechnicalIndicators): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Volume Ratio (current vs average)
  let volumeRatioScore = 50;
  let volumeReason = '';

  if (indicators.volumeRatio > 2) {
    volumeRatioScore = 85;
    volumeReason = 'Very high volume - strong conviction';
  } else if (indicators.volumeRatio > 1.5) {
    volumeRatioScore = 75;
    volumeReason = 'Above average volume';
  } else if (indicators.volumeRatio > 0.8) {
    volumeRatioScore = 50;
    volumeReason = 'Normal volume';
  } else if (indicators.volumeRatio > 0.5) {
    volumeRatioScore = 35;
    volumeReason = 'Below average volume - weak conviction';
  } else {
    volumeRatioScore = 20;
    volumeReason = 'Very low volume - lack of interest';
  }

  components.push({
    name: 'Volume Ratio',
    value: indicators.volumeRatio,
    maxScore: 100,
    score: volumeRatioScore,
    weight: 0.50,
    weightedScore: volumeRatioScore * 0.50,
    signal: indicators.volumeRatio > 1 ? 'bullish' : 'neutral',
    reason: volumeReason,
  });

  // OBV Trend
  let obvScore = 50;
  if (indicators.obvTrend === 'bullish') {
    obvScore = 80;
  } else if (indicators.obvTrend === 'bearish') {
    obvScore = 20;
  }

  components.push({
    name: 'OBV Trend',
    value: indicators.obv,
    maxScore: 100,
    score: obvScore,
    weight: 0.50,
    weightedScore: obvScore * 0.50,
    signal: indicators.obvTrend,
    reason:
      indicators.obvTrend === 'bullish'
        ? 'Accumulation detected (buying pressure)'
        : indicators.obvTrend === 'bearish'
          ? 'Distribution detected (selling pressure)'
          : 'Neutral volume flow',
  });

  return components;
}

// -------------------- PRICE ACTION SCORING --------------------

function scorePriceAction(
  indicators: TechnicalIndicators,
  currentPrice: number,
  high52Week: number,
  low52Week: number
): ScoreComponent[] {
  const components: ScoreComponent[] = [];

  // Distance from 52-week high
  const distFromHigh = ((high52Week - currentPrice) / high52Week) * 100;
  let highScore = 50;

  if (distFromHigh < 5) {
    highScore = 70; // Near highs - momentum
  } else if (distFromHigh < 15) {
    highScore = 60;
  } else if (distFromHigh < 30) {
    highScore = 50;
  } else if (distFromHigh < 50) {
    highScore = 65; // Value opportunity
  } else {
    highScore = 75; // Deep value
  }

  components.push({
    name: 'Distance from 52W High',
    value: Number(distFromHigh.toFixed(2)),
    maxScore: 100,
    score: highScore,
    weight: 0.35,
    weightedScore: highScore * 0.35,
    signal: distFromHigh < 20 ? 'bullish' : 'neutral',
    reason: `${distFromHigh.toFixed(1)}% below 52-week high`,
  });

  // Support/Resistance Analysis
  const supportDist = ((currentPrice - indicators.support1) / currentPrice) * 100;
  const resistanceDist = ((indicators.resistance1 - currentPrice) / currentPrice) * 100;

  let srScore = 50;
  let srReason = '';

  if (supportDist < 2) {
    srScore = 70;
    srReason = 'Near support - good risk/reward';
  } else if (resistanceDist < 2) {
    srScore = 30;
    srReason = 'Near resistance - potential rejection';
  } else if (supportDist < resistanceDist) {
    srScore = 60;
    srReason = 'Closer to support than resistance';
  } else {
    srScore = 40;
    srReason = 'Closer to resistance than support';
  }

  components.push({
    name: 'Support/Resistance',
    value: Number(supportDist.toFixed(2)),
    maxScore: 100,
    score: srScore,
    weight: 0.35,
    weightedScore: srScore * 0.35,
    signal: getSignal(srScore),
    reason: srReason,
  });

  // 52-Week Range Position
  const rangePosition = calculateRangePosition(currentPrice, low52Week, high52Week);
  let rangeScore = 50;

  if (rangePosition > 90) {
    rangeScore = 40; // Very near highs
  } else if (rangePosition > 70) {
    rangeScore = 55;
  } else if (rangePosition > 50) {
    rangeScore = 65;
  } else if (rangePosition > 30) {
    rangeScore = 70;
  } else {
    rangeScore = 80; // Deep in range - value
  }

  components.push({
    name: '52-Week Range Position',
    value: Number(rangePosition.toFixed(2)),
    maxScore: 100,
    score: rangeScore,
    weight: 0.30,
    weightedScore: rangeScore * 0.30,
    signal: rangePosition < 50 ? 'bullish' : 'neutral',
    reason: `At ${rangePosition.toFixed(0)}% of 52-week range`,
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
 * Calculate comprehensive technical score
 */
export function calculateTechnicalScore(
  indicators: TechnicalIndicators,
  currentPrice: number,
  high52Week: number,
  low52Week: number
): TechnicalScore {
  // Score each category
  const trendComponents = scoreTrend(indicators, currentPrice);
  const momentumComponents = scoreMomentum(indicators);
  const volatilityComponents = scoreVolatility(indicators, currentPrice);
  const volumeComponents = scoreVolume(indicators);
  const priceActionComponents = scorePriceAction(
    indicators,
    currentPrice,
    high52Week,
    low52Week
  );

  // Calculate category totals
  const trendTotal = trendComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const momentumTotal = momentumComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const volatilityTotal = volatilityComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const volumeTotal = volumeComponents.reduce((sum, c) => sum + c.weightedScore, 0);
  const priceActionTotal = priceActionComponents.reduce((sum, c) => sum + c.weightedScore, 0);

  // Calculate weighted total score
  const totalScore =
    trendTotal * CATEGORY_WEIGHTS.trend +
    momentumTotal * CATEGORY_WEIGHTS.momentum +
    volatilityTotal * CATEGORY_WEIGHTS.volatility +
    volumeTotal * CATEGORY_WEIGHTS.volume +
    priceActionTotal * CATEGORY_WEIGHTS.priceAction;

  const maxPossibleScore = 100;
  const percentageScore = Number(totalScore.toFixed(1));
  const grade = calculateGrade(percentageScore);

  // Generate summary
  const allComponents = [
    ...trendComponents,
    ...momentumComponents,
    ...volatilityComponents,
    ...volumeComponents,
    ...priceActionComponents,
  ];

  const bullishCount = allComponents.filter((c) => c.signal === 'bullish').length;
  const bearishCount = allComponents.filter((c) => c.signal === 'bearish').length;

  let summary = '';
  if (percentageScore >= 70) {
    summary = `Strong technical setup with ${bullishCount} bullish signals. `;
    summary += indicators.obvTrend === 'bullish'
      ? 'Volume confirms the uptrend. '
      : '';
    summary += 'Favorable risk/reward at current levels.';
  } else if (percentageScore >= 50) {
    summary = `Mixed technical signals with ${bullishCount} bullish and ${bearishCount} bearish indicators. `;
    summary += 'Wait for clearer confirmation before entry.';
  } else {
    summary = `Weak technical setup with ${bearishCount} bearish signals. `;
    summary += 'Consider waiting for a better entry point or avoid.';
  }

  return {
    totalScore: Number(totalScore.toFixed(2)),
    maxPossibleScore,
    percentageScore,
    grade,
    components: {
      trend: trendComponents,
      momentum: momentumComponents,
      volatility: volatilityComponents,
      volume: volumeComponents,
      priceAction: priceActionComponents,
    },
    summary,
  };
}
