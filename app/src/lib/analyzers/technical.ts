// Technical Analysis Scoring
import { TechnicalIndicators, PriceData, OHLCV } from '../types';

interface TechnicalScore {
  total: number;
  breakdown: {
    trend: number;
    momentum: number;
    volume: number;
    volatility: number;
  };
  signals: string[];
  entryPrice: number;
  stopLoss: number;
  target1: number;
  target2: number;
  target3: number;
}

// Score trend indicators
function scoreTrend(indicators: TechnicalIndicators, currentPrice: number): number {
  let score = 50;

  // EMA alignment (Golden/Death cross patterns)
  if (indicators.ema20 > indicators.ema50 && indicators.ema50 > indicators.ema200) {
    score += 20; // Perfect bullish alignment
  } else if (indicators.ema20 < indicators.ema50 && indicators.ema50 < indicators.ema200) {
    score -= 20; // Perfect bearish alignment
  }

  // Price relative to EMAs
  if (currentPrice > indicators.ema20) score += 10;
  if (currentPrice > indicators.ema50) score += 8;
  if (currentPrice > indicators.ema200) score += 7;

  // Subtract if below
  if (currentPrice < indicators.ema20) score -= 10;
  if (currentPrice < indicators.ema50) score -= 8;
  if (currentPrice < indicators.ema200) score -= 7;

  // ADX trend strength
  if (indicators.adx > 25) {
    score += 10; // Strong trend
  } else if (indicators.adx < 20) {
    score -= 5; // Weak/no trend
  }

  return Math.min(100, Math.max(0, score));
}

// Score momentum indicators
function scoreMomentum(indicators: TechnicalIndicators): number {
  let score = 50;

  // RSI analysis
  if (indicators.rsi >= 50 && indicators.rsi <= 70) {
    score += 15; // Bullish momentum
  } else if (indicators.rsi >= 30 && indicators.rsi < 50) {
    score -= 10; // Bearish momentum
  } else if (indicators.rsi > 70) {
    score += 5; // Overbought but strong
  } else if (indicators.rsi < 30) {
    score -= 15; // Oversold
  }

  // MACD analysis
  if (indicators.macd > indicators.macdSignal) {
    score += 12; // Bullish crossover
    if (indicators.macdHistogram > 0) score += 5;
  } else {
    score -= 12; // Bearish crossover
    if (indicators.macdHistogram < 0) score -= 5;
  }

  // Stochastic analysis
  if (indicators.stochasticK > indicators.stochasticD && indicators.stochasticK > 20) {
    score += 8; // Bullish
  } else if (indicators.stochasticK < indicators.stochasticD && indicators.stochasticK < 80) {
    score -= 8; // Bearish
  }

  return Math.min(100, Math.max(0, score));
}

// Score volume indicators
function scoreVolume(indicators: TechnicalIndicators, candles: OHLCV[]): number {
  let score = 50;

  // OBV trend (compare recent to older)
  const recentCandles = candles.slice(-20);
  const olderCandles = candles.slice(-40, -20);

  if (recentCandles.length > 0 && olderCandles.length > 0) {
    const recentAvgVolume = recentCandles.reduce((sum, c) => sum + c.volume, 0) / recentCandles.length;
    const olderAvgVolume = olderCandles.reduce((sum, c) => sum + c.volume, 0) / olderCandles.length;

    // Volume increasing
    if (recentAvgVolume > olderAvgVolume * 1.2) {
      score += 15; // Strong volume increase
    } else if (recentAvgVolume > olderAvgVolume) {
      score += 8; // Moderate increase
    } else if (recentAvgVolume < olderAvgVolume * 0.8) {
      score -= 10; // Volume declining
    }
  }

  // Price vs VWAP
  const currentPrice = candles[candles.length - 1]?.close || 0;
  if (currentPrice > indicators.vwap) {
    score += 10; // Trading above VWAP (bullish)
  } else {
    score -= 10; // Trading below VWAP (bearish)
  }

  return Math.min(100, Math.max(0, score));
}

// Score volatility
function scoreVolatility(indicators: TechnicalIndicators, currentPrice: number): number {
  let score = 50;

  // Bollinger Band position
  const bbRange = indicators.bollingerUpper - indicators.bollingerLower;
  const bbPosition = (currentPrice - indicators.bollingerLower) / bbRange;

  if (bbPosition > 0.8) {
    score += 5; // Near upper band (strong but risky)
  } else if (bbPosition < 0.2) {
    score -= 5; // Near lower band (weak but potential bounce)
  } else if (bbPosition >= 0.4 && bbPosition <= 0.6) {
    score += 10; // Middle (stable)
  }

  // Bollinger Width (squeeze indicator)
  if (indicators.bollingerWidth < 10) {
    score += 5; // Squeeze - potential breakout
  } else if (indicators.bollingerWidth > 25) {
    score -= 5; // Wide bands - high volatility
  }

  // ATR relative to price
  const atrPercent = (indicators.atr / currentPrice) * 100;
  if (atrPercent < 2) {
    score += 10; // Low volatility
  } else if (atrPercent > 4) {
    score -= 10; // High volatility
  }

  return Math.min(100, Math.max(0, score));
}

// Generate trading signals
function generateSignals(indicators: TechnicalIndicators, currentPrice: number): string[] {
  const signals: string[] = [];

  // Trend signals
  if (indicators.trend === 'bullish') {
    signals.push('Bullish trend (EMAs aligned)');
  } else if (indicators.trend === 'bearish') {
    signals.push('Bearish trend (EMAs declining)');
  }

  // Golden/Death cross
  if (indicators.ema50 > indicators.ema200 && indicators.ema20 > indicators.ema50) {
    signals.push('Golden Cross pattern');
  } else if (indicators.ema50 < indicators.ema200 && indicators.ema20 < indicators.ema50) {
    signals.push('Death Cross warning');
  }

  // RSI signals
  if (indicators.rsi > 70) {
    signals.push('RSI overbought (>70)');
  } else if (indicators.rsi < 30) {
    signals.push('RSI oversold (<30)');
  }

  // MACD signals
  if (indicators.macd > indicators.macdSignal && indicators.macdHistogram > 0) {
    signals.push('MACD bullish crossover');
  } else if (indicators.macd < indicators.macdSignal && indicators.macdHistogram < 0) {
    signals.push('MACD bearish crossover');
  }

  // ADX signals
  if (indicators.adx > 25) {
    signals.push(`Strong trend (ADX: ${indicators.adx.toFixed(1)})`);
  } else if (indicators.adx < 20) {
    signals.push('Weak trend / ranging');
  }

  // Bollinger signals
  if (currentPrice > indicators.bollingerUpper) {
    signals.push('Price above upper Bollinger');
  } else if (currentPrice < indicators.bollingerLower) {
    signals.push('Price below lower Bollinger');
  }

  // VWAP signal
  if (currentPrice > indicators.vwap) {
    signals.push('Above VWAP (institutional buying)');
  }

  return signals;
}

// Calculate entry, stop loss, and targets
function calculateLevels(
  indicators: TechnicalIndicators,
  currentPrice: number,
  isBullish: boolean
): { entry: number; stop: number; t1: number; t2: number; t3: number } {
  const atr = indicators.atr;

  if (isBullish) {
    // Entry slightly below current for better risk/reward
    const entry = currentPrice * 0.995;
    // Stop below recent support (2x ATR)
    const stop = Math.min(indicators.bollingerLower, currentPrice - 2 * atr);
    // Targets at 1.5x, 2.5x, 4x risk
    const risk = entry - stop;
    const t1 = entry + risk * 1.5;
    const t2 = entry + risk * 2.5;
    const t3 = entry + risk * 4;

    return { entry, stop, t1, t2, t3 };
  } else {
    // For bearish - inverse levels for short positions
    const entry = currentPrice * 1.005;
    const stop = Math.max(indicators.bollingerUpper, currentPrice + 2 * atr);
    const risk = stop - entry;
    const t1 = entry - risk * 1.5;
    const t2 = entry - risk * 2.5;
    const t3 = entry - risk * 4;

    return { entry, stop, t1, t2, t3 };
  }
}

// Main technical analysis function
export function analyzeTechnicals(priceData: PriceData, indicators: TechnicalIndicators): TechnicalScore {
  const currentPrice = priceData.currentPrice;
  const candles = priceData.history;

  // Calculate component scores
  const trend = scoreTrend(indicators, currentPrice);
  const momentum = scoreMomentum(indicators);
  const volume = scoreVolume(indicators, candles);
  const volatility = scoreVolatility(indicators, currentPrice);

  // Weight the scores
  const total = (
    trend * 0.35 +
    momentum * 0.30 +
    volume * 0.20 +
    volatility * 0.15
  );

  // Generate signals
  const signals = generateSignals(indicators, currentPrice);

  // Determine if bullish for level calculation
  const isBullish = total >= 50;
  const levels = calculateLevels(indicators, currentPrice, isBullish);

  return {
    total: Math.round(total),
    breakdown: {
      trend: Math.round(trend),
      momentum: Math.round(momentum),
      volume: Math.round(volume),
      volatility: Math.round(volatility),
    },
    signals,
    entryPrice: parseFloat(levels.entry.toFixed(2)),
    stopLoss: parseFloat(levels.stop.toFixed(2)),
    target1: parseFloat(levels.t1.toFixed(2)),
    target2: parseFloat(levels.t2.toFixed(2)),
    target3: parseFloat(levels.t3.toFixed(2)),
  };
}
