// ============================================
// TECHNICAL INDICATORS LIBRARY
// ============================================
// All technical indicator calculations in one place
// Each function takes OHLCV data and returns indicator values
// ============================================

import { OHLCV, TechnicalIndicators } from '../types';

// -------------------- MOVING AVERAGES --------------------

/**
 * Simple Moving Average (SMA)
 * Average of last N closing prices
 */
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return 0;
  const slice = prices.slice(-period);
  return slice.reduce((sum, price) => sum + price, 0) / period;
}

/**
 * Exponential Moving Average (EMA)
 * Gives more weight to recent prices
 * EMA = Price * k + EMA(prev) * (1 - k)
 * where k = 2 / (period + 1)
 */
export function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return 0;

  const k = 2 / (period + 1);

  // Start with SMA for first EMA value
  let ema = prices.slice(0, period).reduce((sum, p) => sum + p, 0) / period;

  // Calculate EMA for remaining prices
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }

  return ema;
}

/**
 * Calculate EMA series (for charting)
 */
export function calculateEMASeries(prices: number[], period: number): number[] {
  if (prices.length < period) return [];

  const k = 2 / (period + 1);
  const emaValues: number[] = [];

  // Start with SMA
  let ema = prices.slice(0, period).reduce((sum, p) => sum + p, 0) / period;
  emaValues.push(ema);

  // Calculate rest
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
    emaValues.push(ema);
  }

  return emaValues;
}

// -------------------- RSI (Relative Strength Index) --------------------

/**
 * RSI measures momentum on a 0-100 scale
 * RSI > 70 = overbought
 * RSI < 30 = oversold
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  // Calculate initial average gain/loss
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Calculate smoothed RSI for remaining periods
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - change) / period;
    }
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

/**
 * Calculate RSI series (for charting)
 */
export function calculateRSISeries(prices: number[], period: number = 14): number[] {
  if (prices.length < period + 1) return [];

  const rsiValues: number[] = [];
  let gains = 0;
  let losses = 0;

  // Initial average
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  rsiValues.push(100 - 100 / (1 + rs));

  // Calculate for remaining periods
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - change) / period;
    }

    const currentRs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsiValues.push(100 - 100 / (1 + currentRs));
  }

  return rsiValues;
}

// -------------------- MACD --------------------

/**
 * MACD (Moving Average Convergence Divergence)
 * - MACD Line = EMA(12) - EMA(26)
 * - Signal Line = EMA(9) of MACD Line
 * - Histogram = MACD Line - Signal Line
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macdLine: number; signalLine: number; histogram: number } {
  if (prices.length < slowPeriod + signalPeriod) {
    return { macdLine: 0, signalLine: 0, histogram: 0 };
  }

  // Calculate MACD line series
  const macdLineValues: number[] = [];
  for (let i = slowPeriod; i <= prices.length; i++) {
    const slice = prices.slice(0, i);
    const ema12 = calculateEMA(slice, fastPeriod);
    const ema26 = calculateEMA(slice, slowPeriod);
    macdLineValues.push(ema12 - ema26);
  }

  // Current MACD line
  const macdLine = macdLineValues[macdLineValues.length - 1];

  // Signal line (EMA of MACD line)
  const signalLine = calculateEMA(macdLineValues, signalPeriod);

  // Histogram
  const histogram = macdLine - signalLine;

  return {
    macdLine: Number(macdLine.toFixed(4)),
    signalLine: Number(signalLine.toFixed(4)),
    histogram: Number(histogram.toFixed(4)),
  };
}

// -------------------- ATR (Average True Range) --------------------

/**
 * ATR measures volatility
 * True Range = max(high-low, abs(high-prevClose), abs(low-prevClose))
 * ATR = EMA of True Range
 */
export function calculateATR(data: OHLCV[], period: number = 14): number {
  if (data.length < period + 1) return 0;

  const trueRanges: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevClose = data[i - 1].close;

    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }

  return calculateEMA(trueRanges, period);
}

// -------------------- BOLLINGER BANDS --------------------

/**
 * Bollinger Bands
 * - Middle = SMA(20)
 * - Upper = Middle + 2 * StdDev
 * - Lower = Middle - 2 * StdDev
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): { upper: number; middle: number; lower: number; width: number } {
  if (prices.length < period) {
    return { upper: 0, middle: 0, lower: 0, width: 0 };
  }

  const slice = prices.slice(-period);
  const middle = slice.reduce((sum, p) => sum + p, 0) / period;

  // Calculate standard deviation
  const squaredDiffs = slice.map((p) => Math.pow(p - middle, 2));
  const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / period;
  const stdDev = Math.sqrt(variance);

  const upper = middle + stdDevMultiplier * stdDev;
  const lower = middle - stdDevMultiplier * stdDev;
  const width = ((upper - lower) / middle) * 100; // Width as percentage

  return {
    upper: Number(upper.toFixed(2)),
    middle: Number(middle.toFixed(2)),
    lower: Number(lower.toFixed(2)),
    width: Number(width.toFixed(2)),
  };
}

// -------------------- STOCHASTIC OSCILLATOR --------------------

/**
 * Stochastic Oscillator
 * %K = (Current Close - Lowest Low) / (Highest High - Lowest Low) * 100
 * %D = SMA of %K
 */
export function calculateStochastic(
  data: OHLCV[],
  kPeriod: number = 14,
  dPeriod: number = 3
): { k: number; d: number } {
  if (data.length < kPeriod + dPeriod) {
    return { k: 50, d: 50 };
  }

  const kValues: number[] = [];

  for (let i = kPeriod - 1; i < data.length; i++) {
    const slice = data.slice(i - kPeriod + 1, i + 1);
    const highestHigh = Math.max(...slice.map((d) => d.high));
    const lowestLow = Math.min(...slice.map((d) => d.low));
    const currentClose = data[i].close;

    const k =
      highestHigh === lowestLow
        ? 50
        : ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
    kValues.push(k);
  }

  const k = kValues[kValues.length - 1];
  const d = calculateSMA(kValues, dPeriod);

  return {
    k: Number(k.toFixed(2)),
    d: Number(d.toFixed(2)),
  };
}

// -------------------- OBV (On-Balance Volume) --------------------

/**
 * OBV measures buying/selling pressure
 * If close > prevClose: OBV += volume
 * If close < prevClose: OBV -= volume
 */
export function calculateOBV(data: OHLCV[]): number {
  if (data.length < 2) return 0;

  let obv = 0;

  for (let i = 1; i < data.length; i++) {
    if (data[i].close > data[i - 1].close) {
      obv += data[i].volume;
    } else if (data[i].close < data[i - 1].close) {
      obv -= data[i].volume;
    }
  }

  return obv;
}

/**
 * Determine OBV trend direction
 */
export function calculateOBVTrend(data: OHLCV[], period: number = 20): 'bullish' | 'bearish' | 'neutral' {
  if (data.length < period + 1) return 'neutral';

  // Calculate OBV values for last N periods
  const obvValues: number[] = [];
  let obv = 0;

  for (let i = 1; i < data.length; i++) {
    if (data[i].close > data[i - 1].close) {
      obv += data[i].volume;
    } else if (data[i].close < data[i - 1].close) {
      obv -= data[i].volume;
    }
    if (i >= data.length - period) {
      obvValues.push(obv);
    }
  }

  // Calculate OBV EMA trend
  const obvStart = obvValues[0];
  const obvEnd = obvValues[obvValues.length - 1];
  const obvChange = ((obvEnd - obvStart) / Math.abs(obvStart)) * 100;

  if (obvChange > 5) return 'bullish';
  if (obvChange < -5) return 'bearish';
  return 'neutral';
}

// -------------------- ADX (Average Directional Index) --------------------

/**
 * ADX measures trend strength (not direction)
 * ADX > 25 = trending market
 * ADX < 20 = ranging market
 */
export function calculateADX(data: OHLCV[], period: number = 14): number {
  if (data.length < period * 2) return 0;

  const plusDM: number[] = [];
  const minusDM: number[] = [];
  const trueRanges: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevHigh = data[i - 1].high;
    const prevLow = data[i - 1].low;
    const prevClose = data[i - 1].close;

    // Directional Movement
    const upMove = high - prevHigh;
    const downMove = prevLow - low;

    plusDM.push(upMove > downMove && upMove > 0 ? upMove : 0);
    minusDM.push(downMove > upMove && downMove > 0 ? downMove : 0);

    // True Range
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }

  // Smoothed values using Wilder's smoothing
  const smoothedPlusDM = calculateWilderSmoothing(plusDM, period);
  const smoothedMinusDM = calculateWilderSmoothing(minusDM, period);
  const smoothedTR = calculateWilderSmoothing(trueRanges, period);

  if (smoothedTR === 0) return 0;

  // +DI and -DI
  const plusDI = (smoothedPlusDM / smoothedTR) * 100;
  const minusDI = (smoothedMinusDM / smoothedTR) * 100;

  // DX
  const diSum = plusDI + minusDI;
  if (diSum === 0) return 0;

  const dx = (Math.abs(plusDI - minusDI) / diSum) * 100;

  // ADX is smoothed DX (simplified - just return DX for now)
  return Number(dx.toFixed(2));
}

function calculateWilderSmoothing(values: number[], period: number): number {
  if (values.length < period) return 0;

  let smoothed = values.slice(0, period).reduce((sum, v) => sum + v, 0);

  for (let i = period; i < values.length; i++) {
    smoothed = smoothed - smoothed / period + values[i];
  }

  return smoothed / period;
}

/**
 * Get trend strength description
 */
export function getTrendStrength(adx: number): 'strong' | 'moderate' | 'weak' | 'none' {
  if (adx >= 40) return 'strong';
  if (adx >= 25) return 'moderate';
  if (adx >= 15) return 'weak';
  return 'none';
}

// -------------------- PIVOT POINTS --------------------

/**
 * Calculate Pivot Points (Standard)
 */
export function calculatePivotPoints(data: OHLCV[]): {
  pivotPoint: number;
  resistance1: number;
  resistance2: number;
  support1: number;
  support2: number;
} {
  if (data.length === 0) {
    return { pivotPoint: 0, resistance1: 0, resistance2: 0, support1: 0, support2: 0 };
  }

  const lastDay = data[data.length - 1];
  const high = lastDay.high;
  const low = lastDay.low;
  const close = lastDay.close;

  const pivotPoint = (high + low + close) / 3;
  const resistance1 = 2 * pivotPoint - low;
  const support1 = 2 * pivotPoint - high;
  const resistance2 = pivotPoint + (high - low);
  const support2 = pivotPoint - (high - low);

  return {
    pivotPoint: Number(pivotPoint.toFixed(2)),
    resistance1: Number(resistance1.toFixed(2)),
    resistance2: Number(resistance2.toFixed(2)),
    support1: Number(support1.toFixed(2)),
    support2: Number(support2.toFixed(2)),
  };
}

// -------------------- VOLUME ANALYSIS --------------------

/**
 * Calculate volume ratio (current vs average)
 */
export function calculateVolumeRatio(data: OHLCV[], period: number = 20): number {
  if (data.length < period) return 1;

  const avgVolume =
    data.slice(-period, -1).reduce((sum, d) => sum + d.volume, 0) / (period - 1);
  const currentVolume = data[data.length - 1].volume;

  return avgVolume === 0 ? 1 : Number((currentVolume / avgVolume).toFixed(2));
}

// -------------------- MAIN FUNCTION --------------------

/**
 * Calculate all technical indicators for a stock
 */
export function calculateAllIndicators(data: OHLCV[]): TechnicalIndicators {
  const closePrices = data.map((d) => d.close);

  // Moving Averages
  const ema10 = Number(calculateEMA(closePrices, 10).toFixed(2));
  const ema20 = Number(calculateEMA(closePrices, 20).toFixed(2));
  const ema50 = Number(calculateEMA(closePrices, 50).toFixed(2));
  const ema200 = Number(calculateEMA(closePrices, 200).toFixed(2));
  const sma10 = Number(calculateSMA(closePrices, 10).toFixed(2));
  const sma20 = Number(calculateSMA(closePrices, 20).toFixed(2));
  const sma50 = Number(calculateSMA(closePrices, 50).toFixed(2));
  const sma200 = Number(calculateSMA(closePrices, 200).toFixed(2));

  // Momentum
  const rsi14 = Number(calculateRSI(closePrices, 14).toFixed(2));
  const macd = calculateMACD(closePrices);
  const stochastic = calculateStochastic(data);

  // Volatility
  const atr14 = Number(calculateATR(data, 14).toFixed(2));
  const bollingerBands = calculateBollingerBands(closePrices);

  // Volume
  const obv = calculateOBV(data);
  const obvTrend = calculateOBVTrend(data);
  const volumeRatio = calculateVolumeRatio(data);

  // Trend
  const adx = calculateADX(data);
  const trendStrength = getTrendStrength(adx);

  // Price Levels
  const pivots = calculatePivotPoints(data);

  return {
    // Moving Averages
    ema10,
    ema20,
    ema50,
    ema200,
    sma10,
    sma20,
    sma50,
    sma200,

    // Momentum
    rsi14,
    macd,
    stochastic,

    // Volatility
    atr14,
    bollingerBands,

    // Volume
    obv,
    obvTrend,
    volumeRatio,

    // Trend
    adx,
    trendStrength,

    // Price Levels
    pivotPoint: pivots.pivotPoint,
    resistance1: pivots.resistance1,
    resistance2: pivots.resistance2,
    support1: pivots.support1,
    support2: pivots.support2,
  };
}
