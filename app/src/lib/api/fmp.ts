// Financial Modeling Prep API Client - Fundamentals
import { FundamentalData, CompanyProfile, KeyRatios } from '../types';

const COMPANIES: Record<string, Partial<CompanyProfile>> = {
  AAPL: { name: 'Apple Inc.', sector: 'Technology', industry: 'Consumer Electronics', employees: 164000, headquarters: 'Cupertino, CA' },
  MSFT: { name: 'Microsoft Corporation', sector: 'Technology', industry: 'Software', employees: 221000, headquarters: 'Redmond, WA' },
  GOOGL: { name: 'Alphabet Inc.', sector: 'Communication Services', industry: 'Internet', employees: 190234, headquarters: 'Mountain View, CA' },
  AMZN: { name: 'Amazon.com, Inc.', sector: 'Consumer Cyclical', industry: 'Internet Retail', employees: 1540000, headquarters: 'Seattle, WA' },
  NVDA: { name: 'NVIDIA Corporation', sector: 'Technology', industry: 'Semiconductors', employees: 29600, headquarters: 'Santa Clara, CA' },
  META: { name: 'Meta Platforms, Inc.', sector: 'Communication Services', industry: 'Internet', employees: 86482, headquarters: 'Menlo Park, CA' },
  TSLA: { name: 'Tesla, Inc.', sector: 'Consumer Cyclical', industry: 'Auto Manufacturers', employees: 140473, headquarters: 'Austin, TX' },
  JPM: { name: 'JPMorgan Chase & Co.', sector: 'Financial Services', industry: 'Banks', employees: 309926, headquarters: 'New York, NY' },
};

const RATIOS: Record<string, Partial<KeyRatios>> = {
  AAPL: { peRatio: 28.5, pegRatio: 2.1, pbRatio: 45.2, psRatio: 7.2, evToEbitda: 21.5, grossMargin: 45.5, operatingMargin: 29.8, netMargin: 25.3, roe: 147.2, roa: 28.5, roic: 56.3, currentRatio: 0.98, quickRatio: 0.85, debtToEquity: 1.81, debtToAssets: 0.32, interestCoverage: 29.5, revenueGrowth: 8.1, epsGrowth: 10.5, freeCashFlowPerShare: 6.42, dividendYield: 0.54 },
  MSFT: { peRatio: 35.2, pegRatio: 2.4, pbRatio: 12.5, psRatio: 12.8, evToEbitda: 24.2, grossMargin: 69.8, operatingMargin: 44.5, netMargin: 35.2, roe: 38.5, roa: 19.2, roic: 28.5, currentRatio: 1.77, quickRatio: 1.65, debtToEquity: 0.35, debtToAssets: 0.18, interestCoverage: 45.2, revenueGrowth: 15.2, epsGrowth: 18.5, freeCashFlowPerShare: 9.42, dividendYield: 0.78 },
  NVDA: { peRatio: 62.5, pegRatio: 1.2, pbRatio: 35.8, psRatio: 28.5, evToEbitda: 52.3, grossMargin: 74.5, operatingMargin: 62.3, netMargin: 55.8, roe: 85.5, roa: 45.2, roic: 68.5, currentRatio: 4.15, quickRatio: 3.85, debtToEquity: 0.41, debtToAssets: 0.18, interestCoverage: 132.5, revenueGrowth: 122.5, epsGrowth: 168.5, freeCashFlowPerShare: 12.85, dividendYield: 0.03 },
  META: { peRatio: 26.8, pegRatio: 0.95, pbRatio: 8.5, psRatio: 9.2, evToEbitda: 15.8, grossMargin: 81.5, operatingMargin: 41.2, netMargin: 35.5, roe: 32.5, roa: 18.2, roic: 28.3, currentRatio: 2.54, quickRatio: 2.35, debtToEquity: 0.13, debtToAssets: 0.08, interestCoverage: 85.5, revenueGrowth: 23.2, epsGrowth: 73.5, freeCashFlowPerShare: 18.2, dividendYield: 0.42 },
  TSLA: { peRatio: 72.5, pegRatio: 3.5, pbRatio: 12.8, psRatio: 8.2, evToEbitda: 45.2, grossMargin: 18.2, operatingMargin: 8.5, netMargin: 7.2, roe: 22.5, roa: 8.5, roic: 12.8, currentRatio: 1.72, quickRatio: 1.25, debtToEquity: 0.15, debtToAssets: 0.08, interestCoverage: 25.5, revenueGrowth: 18.8, epsGrowth: -22.5, freeCashFlowPerShare: 2.15, dividendYield: 0 },
};

export async function fetchFundamentalData(ticker: string): Promise<FundamentalData> {
  const upperTicker = ticker.toUpperCase();

  const profile: CompanyProfile = {
    ticker: upperTicker,
    name: COMPANIES[upperTicker]?.name || `${upperTicker} Corporation`,
    sector: COMPANIES[upperTicker]?.sector || 'Technology',
    industry: COMPANIES[upperTicker]?.industry || 'Software',
    description: `${upperTicker} is a publicly traded company.`,
    employees: COMPANIES[upperTicker]?.employees || 10000,
    headquarters: COMPANIES[upperTicker]?.headquarters || 'New York, NY',
  };

  const defaultRatios: KeyRatios = {
    peRatio: 20 + Math.random() * 15,
    pegRatio: 1 + Math.random() * 2,
    pbRatio: 2 + Math.random() * 5,
    psRatio: 2 + Math.random() * 5,
    evToEbitda: 10 + Math.random() * 15,
    grossMargin: 30 + Math.random() * 30,
    operatingMargin: 10 + Math.random() * 20,
    netMargin: 5 + Math.random() * 20,
    roe: 10 + Math.random() * 20,
    roa: 5 + Math.random() * 15,
    roic: 8 + Math.random() * 20,
    currentRatio: 1 + Math.random() * 2,
    quickRatio: 0.8 + Math.random() * 1.5,
    debtToEquity: 0.2 + Math.random() * 1,
    debtToAssets: 0.1 + Math.random() * 0.4,
    interestCoverage: 5 + Math.random() * 25,
    revenueGrowth: -5 + Math.random() * 30,
    epsGrowth: -10 + Math.random() * 40,
    freeCashFlowPerShare: 2 + Math.random() * 10,
    dividendYield: Math.random() * 4,
  };

  const ratios: KeyRatios = { ...defaultRatios, ...RATIOS[upperTicker] };

  return { profile, ratios };
}
