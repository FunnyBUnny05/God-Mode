// Technical Indicators Library
import { OHLCV, TechnicalIndicators } from '../types';

// Simple Moving Average
export function calculateSMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(0);
    } else {
      const slice = data.slice(i - period + 1, i + 1);
      result.push(slice.reduce((a, b) => a + b, 0) / period);
    }
  }
  return result;
}

// Exponential Moving Average
export function calculateEMA(data: number[], period: number): number[] {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);

  // Start with SMA for first value
  let ema = data.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(0);
    } else if (i === period - 1) {
      result.push(ema);
    } else {
      ema = (data[i] - ema) * multiplier + ema;
      result.push(ema);
    }
  }
  return result;
}

// Relative Strength Index
export function calculateRSI(closes: number[], period: number = 14): number[] {
  const result: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  for (let i = 0; i < closes.length; i++) {
    if (i < period) {
      result.push(50); // Neutral
    } else {
      const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;

      if (avgLoss === 0) {
        result.push(100);
      } else {
        const rs = avgGain / avgLoss;
        result.push(100 - (100 / (1 + rs)));
      }
    }
  }
  return result;
}

// MACD (Moving Average Convergence Divergence)
export function calculateMACD(closes: number[]): { macd: number[]; signal: number[]; histogram: number[] } {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);

  const macdLine: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    macdLine.push(ema12[i] - ema26[i]);
  }

  const signalLine = calculateEMA(macdLine, 9);

  const histogram: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    histogram.push(macdLine[i] - signalLine[i]);
  }

  return { macd: macdLine, signal: signalLine, histogram };
}

// Average True Range (ATR)
export function calculateATR(candles: OHLCV[], period: number = 14): number[] {
  const trueRanges: number[] = [];

  for (let i = 0; i < candles.length; i++) {
    if (i === 0) {
      trueRanges.push(candles[i].high - candles[i].low);
    } else {
      const tr = Math.max(
        candles[i].high - candles[i].low,
        Math.abs(candles[i].high - candles[i - 1].close),
        Math.abs(candles[i].low - candles[i - 1].close)
      );
      trueRanges.push(tr);
    }
  }

  return calculateSMA(trueRanges, period);
}

// ADX (Average Directional Index)
export function calculateADX(candles: OHLCV[], period: number = 14): number[] {
  const result: number[] = [];
  const plusDM: number[] = [];
  const minusDM: number[] = [];
  const tr: number[] = [];

  for (let i = 1; i < candles.length; i++) {
    const highDiff = candles[i].high - candles[i - 1].high;
    const lowDiff = candles[i - 1].low - candles[i].low;

    plusDM.push(highDiff > lowDiff && highDiff > 0 ? highDiff : 0);
    minusDM.push(lowDiff > highDiff && lowDiff > 0 ? lowDiff : 0);

    tr.push(Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - candles[i - 1].close),
      Math.abs(candles[i].low - candles[i - 1].close)
    ));
  }

  const smoothTR = calculateEMA(tr, period);
  const smoothPlusDM = calculateEMA(plusDM, period);
  const smoothMinusDM = calculateEMA(minusDM, period);

  const dx: number[] = [];
  for (let i = 0; i < smoothTR.length; i++) {
    if (smoothTR[i] === 0) {
      dx.push(0);
    } else {
      const plusDI = (smoothPlusDM[i] / smoothTR[i]) * 100;
      const minusDI = (smoothMinusDM[i] / smoothTR[i]) * 100;
      const diSum = plusDI + minusDI;
      dx.push(diSum === 0 ? 0 : (Math.abs(plusDI - minusDI) / diSum) * 100);
    }
  }

  result.push(0); // First element offset
  result.push(...calculateEMA(dx, period));

  return result;
}

// Bollinger Bands
export function calculateBollingerBands(closes: number[], period: number = 20, stdDev: number = 2): {
  upper: number[];
  middle: number[];
  lower: number[];
  width: number[];
} {
  const middle = calculateSMA(closes, period);
  const upper: number[] = [];
  const lower: number[] = [];
  const width: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      upper.push(0);
      lower.push(0);
      width.push(0);
    } else {
      const slice = closes.slice(i - period + 1, i + 1);
      const mean = middle[i];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period;
      const std = Math.sqrt(variance);

      upper.push(mean + stdDev * std);
      lower.push(mean - stdDev * std);
      width.push(middle[i] !== 0 ? ((upper[i] - lower[i]) / middle[i]) * 100 : 0);
    }
  }

  return { upper, middle, lower, width };
}

// On-Balance Volume
export function calculateOBV(candles: OHLCV[]): number[] {
  const obv: number[] = [0];

  for (let i = 1; i < candles.length; i++) {
    if (candles[i].close > candles[i - 1].close) {
      obv.push(obv[i - 1] + candles[i].volume);
    } else if (candles[i].close < candles[i - 1].close) {
      obv.push(obv[i - 1] - candles[i].volume);
    } else {
      obv.push(obv[i - 1]);
    }
  }

  return obv;
}

// Stochastic Oscillator
export function calculateStochastic(candles: OHLCV[], kPeriod: number = 14, dPeriod: number = 3): {
  k: number[];
  d: number[];
} {
  const k: number[] = [];

  for (let i = 0; i < candles.length; i++) {
    if (i < kPeriod - 1) {
      k.push(50);
    } else {
      const slice = candles.slice(i - kPeriod + 1, i + 1);
      const lowestLow = Math.min(...slice.map(c => c.low));
      const highestHigh = Math.max(...slice.map(c => c.high));
      const range = highestHigh - lowestLow;

      if (range === 0) {
        k.push(50);
      } else {
        k.push(((candles[i].close - lowestLow) / range) * 100);
      }
    }
  }

  const d = calculateSMA(k, dPeriod);

  return { k, d };
}

// VWAP (Volume Weighted Average Price)
export function calculateVWAP(candles: OHLCV[]): number[] {
  const vwap: number[] = [];
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;

  for (const candle of candles) {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3;
    cumulativeTPV += typicalPrice * candle.volume;
    cumulativeVolume += candle.volume;
    vwap.push(cumulativeVolume === 0 ? 0 : cumulativeTPV / cumulativeVolume);
  }

  return vwap;
}

// Calculate All Technical Indicators
export function calculateAllIndicators(candles: OHLCV[]): TechnicalIndicators {
  const closes = candles.map(c => c.close);
  const lastIndex = closes.length - 1;

  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const ema200 = calculateEMA(closes, 200);
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);
  const rsi = calculateRSI(closes, 14);
  const { macd, signal, histogram } = calculateMACD(closes);
  const atr = calculateATR(candles, 14);
  const adx = calculateADX(candles, 14);
  const bb = calculateBollingerBands(closes, 20, 2);
  const obv = calculateOBV(candles);
  const stoch = calculateStochastic(candles, 14, 3);
  const vwap = calculateVWAP(candles);

  // Calculate trend
  const currentPrice = closes[lastIndex];
  let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral';

  if (currentPrice > ema20[lastIndex] && ema20[lastIndex] > ema50[lastIndex]) {
    trend = 'bullish';
  } else if (currentPrice < ema20[lastIndex] && ema20[lastIndex] < ema50[lastIndex]) {
    trend = 'bearish';
  }

  // Calculate momentum
  let momentum: 'strong' | 'moderate' | 'weak' = 'moderate';
  const currentRSI = rsi[lastIndex];
  const currentADX = adx[lastIndex];

  if (currentADX > 25 && (currentRSI > 60 || currentRSI < 40)) {
    momentum = 'strong';
  } else if (currentADX < 20) {
    momentum = 'weak';
  }

  // Calculate volatility
  const atrPercent = (atr[lastIndex] / currentPrice) * 100;
  let volatility: 'high' | 'medium' | 'low' = 'medium';

  if (atrPercent > 3) {
    volatility = 'high';
  } else if (atrPercent < 1.5) {
    volatility = 'low';
  }

  return {
    ema20: ema20[lastIndex],
    ema50: ema50[lastIndex],
    ema200: ema200[lastIndex],
    sma20: sma20[lastIndex],
    sma50: sma50[lastIndex],
    sma200: sma200[lastIndex],
    rsi: currentRSI,
    macd: macd[lastIndex],
    macdSignal: signal[lastIndex],
    macdHistogram: histogram[lastIndex],
    atr: atr[lastIndex],
    adx: currentADX,
    bollingerUpper: bb.upper[lastIndex],
    bollingerMiddle: bb.middle[lastIndex],
    bollingerLower: bb.lower[lastIndex],
    bollingerWidth: bb.width[lastIndex],
    obv: obv[lastIndex],
    stochasticK: stoch.k[lastIndex],
    stochasticD: stoch.d[lastIndex],
    vwap: vwap[lastIndex],
    trend,
    momentum,
    volatility,
  };
}
