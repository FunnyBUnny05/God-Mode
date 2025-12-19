// ============================================
// POLYGON.IO API CLIENT
// ============================================
// Fetches: Price data, OHLCV, volume, market cap
// Docs: https://polygon.io/docs
// ============================================

import { PriceData, OHLCV } from '../types';

const POLYGON_API_KEY = process.env.POLYGON_API_KEY || 'demo';
const BASE_URL = 'https://api.polygon.io';

// -------------------- MOCK DATA --------------------
// Used for development without API key

function generateMockOHLCV(ticker: string, days: number = 252 * 5): OHLCV[] {
  const data: OHLCV[] = [];
  const basePrice = getBasePrice(ticker);
  let currentPrice = basePrice * 0.6; // Start from 60% of current price (5 years ago)

  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    // Random daily change (-3% to +3%)
    const dailyChange = (Math.random() - 0.48) * 0.03; // Slight upward bias
    currentPrice = currentPrice * (1 + dailyChange);

    // Generate realistic OHLCV
    const volatility = currentPrice * 0.02;
    const open = currentPrice + (Math.random() - 0.5) * volatility;
    const close = currentPrice;
    const high = Math.max(open, close) + Math.random() * volatility;
    const low = Math.min(open, close) - Math.random() * volatility;
    const volume = Math.floor(10000000 + Math.random() * 50000000);

    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
  }

  return data;
}

function getBasePrice(ticker: string): number {
  const prices: Record<string, number> = {
    AAPL: 178.50,
    MSFT: 378.25,
    GOOGL: 141.80,
    AMZN: 178.90,
    NVDA: 495.22,
    META: 505.75,
    TSLA: 248.50,
    JPM: 195.40,
    V: 275.80,
    JNJ: 156.20,
    WMT: 165.30,
    PG: 158.90,
    XOM: 105.40,
    HD: 345.60,
    BAC: 33.80,
    DIS: 112.45,
    NFLX: 485.30,
    INTC: 45.20,
    AMD: 145.80,
    CRM: 265.40,
  };
  return prices[ticker.toUpperCase()] || 100 + Math.random() * 200;
}

function getMockPriceData(ticker: string): PriceData {
  const historicalPrices = generateMockOHLCV(ticker);
  const latestPrice = historicalPrices[historicalPrices.length - 1];
  const previousPrice = historicalPrices[historicalPrices.length - 2];

  // Calculate 52-week high/low
  const last252Days = historicalPrices.slice(-252);
  const high52Week = Math.max(...last252Days.map((d) => d.high));
  const low52Week = Math.min(...last252Days.map((d) => d.low));

  // Calculate average volume
  const last20Days = historicalPrices.slice(-20);
  const avgVolume = Math.floor(
    last20Days.reduce((sum, d) => sum + d.volume, 0) / 20
  );

  const change = latestPrice.close - previousPrice.close;
  const changePercent = (change / previousPrice.close) * 100;

  // Estimate market cap based on price
  const sharesOutstanding = getSharesOutstanding(ticker);
  const marketCap = latestPrice.close * sharesOutstanding;

  return {
    ticker: ticker.toUpperCase(),
    currentPrice: latestPrice.close,
    previousClose: previousPrice.close,
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    high52Week: Number(high52Week.toFixed(2)),
    low52Week: Number(low52Week.toFixed(2)),
    marketCap,
    avgVolume,
    historicalPrices,
  };
}

function getSharesOutstanding(ticker: string): number {
  const shares: Record<string, number> = {
    AAPL: 15500000000,
    MSFT: 7430000000,
    GOOGL: 12350000000,
    AMZN: 10300000000,
    NVDA: 24700000000,
    META: 2570000000,
    TSLA: 3170000000,
    JPM: 2870000000,
    V: 2050000000,
    JNJ: 2410000000,
  };
  return shares[ticker.toUpperCase()] || 1000000000;
}

// -------------------- REAL API FUNCTIONS --------------------

async function fetchFromPolygon(endpoint: string): Promise<unknown> {
  const url = `${BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}apiKey=${POLYGON_API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Polygon API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Get current price and quote data
async function fetchCurrentQuote(ticker: string): Promise<{
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
}> {
  if (POLYGON_API_KEY === 'demo') {
    const mockData = getMockPriceData(ticker);
    return {
      price: mockData.currentPrice,
      change: mockData.change,
      changePercent: mockData.changePercent,
      previousClose: mockData.previousClose,
    };
  }

  const data = await fetchFromPolygon(`/v2/aggs/ticker/${ticker}/prev`) as {
    results: Array<{ c: number; o: number }>;
  };

  const result = data.results[0];
  return {
    price: result.c,
    change: result.c - result.o,
    changePercent: ((result.c - result.o) / result.o) * 100,
    previousClose: result.o,
  };
}

// Get historical OHLCV data
async function fetchHistoricalData(
  ticker: string,
  from: string,
  to: string,
  timespan: 'day' | 'week' | 'month' = 'day'
): Promise<OHLCV[]> {
  if (POLYGON_API_KEY === 'demo') {
    return generateMockOHLCV(ticker);
  }

  const data = await fetchFromPolygon(
    `/v2/aggs/ticker/${ticker}/range/1/${timespan}/${from}/${to}?adjusted=true&sort=asc&limit=5000`
  ) as {
    results: Array<{
      t: number;
      o: number;
      h: number;
      l: number;
      c: number;
      v: number;
    }>;
  };

  return data.results.map((bar) => ({
    date: new Date(bar.t).toISOString().split('T')[0],
    open: bar.o,
    high: bar.h,
    low: bar.l,
    close: bar.c,
    volume: bar.v,
  }));
}

// Get ticker details (market cap, shares outstanding, etc.)
async function fetchTickerDetails(ticker: string): Promise<{
  marketCap: number;
  sharesOutstanding: number;
}> {
  if (POLYGON_API_KEY === 'demo') {
    const shares = getSharesOutstanding(ticker);
    const price = getBasePrice(ticker);
    return {
      marketCap: price * shares,
      sharesOutstanding: shares,
    };
  }

  const data = await fetchFromPolygon(`/v3/reference/tickers/${ticker}`) as {
    results: {
      market_cap: number;
      share_class_shares_outstanding: number;
    };
  };

  return {
    marketCap: data.results.market_cap,
    sharesOutstanding: data.results.share_class_shares_outstanding,
  };
}

// -------------------- MAIN EXPORT --------------------

/**
 * Fetches complete price data for a stock
 * Uses mock data if POLYGON_API_KEY is not set
 */
export async function fetchPriceData(ticker: string): Promise<PriceData> {
  const upperTicker = ticker.toUpperCase();

  // Use mock data if no API key
  if (POLYGON_API_KEY === 'demo') {
    console.log(`[Polygon] Using mock data for ${upperTicker}`);
    return getMockPriceData(upperTicker);
  }

  try {
    // Calculate date range (5 years of data)
    const to = new Date().toISOString().split('T')[0];
    const from = new Date(Date.now() - 5 * 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    // Fetch all data in parallel
    const [quote, historicalPrices, details] = await Promise.all([
      fetchCurrentQuote(upperTicker),
      fetchHistoricalData(upperTicker, from, to),
      fetchTickerDetails(upperTicker),
    ]);

    // Calculate 52-week high/low
    const last252Days = historicalPrices.slice(-252);
    const high52Week = Math.max(...last252Days.map((d) => d.high));
    const low52Week = Math.min(...last252Days.map((d) => d.low));

    // Calculate average volume (20-day)
    const last20Days = historicalPrices.slice(-20);
    const avgVolume = Math.floor(
      last20Days.reduce((sum, d) => sum + d.volume, 0) / 20
    );

    return {
      ticker: upperTicker,
      currentPrice: quote.price,
      previousClose: quote.previousClose,
      change: quote.change,
      changePercent: quote.changePercent,
      high52Week,
      low52Week,
      marketCap: details.marketCap,
      avgVolume,
      historicalPrices,
    };
  } catch (error) {
    console.error(`[Polygon] Error fetching data for ${upperTicker}:`, error);
    console.log(`[Polygon] Falling back to mock data`);
    return getMockPriceData(upperTicker);
  }
}

/**
 * Fetches only historical OHLCV data
 */
export async function fetchOHLCV(
  ticker: string,
  days: number = 252 * 5
): Promise<OHLCV[]> {
  if (POLYGON_API_KEY === 'demo') {
    return generateMockOHLCV(ticker, days);
  }

  const to = new Date().toISOString().split('T')[0];
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  return fetchHistoricalData(ticker, from, to);
}

export { getMockPriceData, generateMockOHLCV };
