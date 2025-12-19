// Polygon.io API Client - Price Data
import { PriceData, OHLCV } from '../types';

function generateMockOHLCV(ticker: string, days: number = 252): OHLCV[] {
  const data: OHLCV[] = [];
  const basePrice = getBasePrice(ticker);
  let currentPrice = basePrice * 0.7;
  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const dailyChange = (Math.random() - 0.48) * 0.03;
    currentPrice = currentPrice * (1 + dailyChange);

    const volatility = currentPrice * 0.02;
    const open = currentPrice + (Math.random() - 0.5) * volatility;
    const close = currentPrice;
    const high = Math.max(open, close) + Math.random() * volatility;
    const low = Math.min(open, close) - Math.random() * volatility;

    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(10000000 + Math.random() * 50000000),
    });
  }
  return data;
}

function getBasePrice(ticker: string): number {
  const prices: Record<string, number> = {
    AAPL: 178.50, MSFT: 378.25, GOOGL: 141.80, AMZN: 178.90,
    NVDA: 495.22, META: 505.75, TSLA: 248.50, JPM: 195.40,
  };
  return prices[ticker.toUpperCase()] || 100 + Math.random() * 200;
}

export async function fetchPriceData(ticker: string): Promise<PriceData> {
  const upperTicker = ticker.toUpperCase();
  const history = generateMockOHLCV(upperTicker);
  const latest = history[history.length - 1];
  const previous = history[history.length - 2];

  const last252 = history.slice(-252);
  const high52Week = Math.max(...last252.map(d => d.high));
  const low52Week = Math.min(...last252.map(d => d.low));

  const last20 = history.slice(-20);
  const avgVolume = Math.floor(last20.reduce((sum, d) => sum + d.volume, 0) / 20);

  const sharesMap: Record<string, number> = {
    AAPL: 15500000000, MSFT: 7430000000, GOOGL: 12350000000,
    AMZN: 10300000000, NVDA: 24700000000, META: 2570000000,
  };

  return {
    ticker: upperTicker,
    currentPrice: latest.close,
    previousClose: previous.close,
    dayHigh: latest.high,
    dayLow: latest.low,
    high52Week: Number(high52Week.toFixed(2)),
    low52Week: Number(low52Week.toFixed(2)),
    volume: latest.volume,
    avgVolume,
    marketCap: latest.close * (sharesMap[upperTicker] || 1000000000),
    history,
  };
}
