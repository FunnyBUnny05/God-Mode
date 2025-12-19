// ============================================
// FINANCIAL MODELING PREP (FMP) API CLIENT
// ============================================
// Fetches: Fundamentals, financials, ratios, company info
// Docs: https://site.financialmodelingprep.com/developer/docs
// ============================================

import {
  FundamentalData,
  CompanyProfile,
  KeyRatios,
  IncomeStatement,
  BalanceSheet,
  CashFlowStatement,
} from '../types';

const FMP_API_KEY = process.env.FMP_API_KEY || 'demo';
const BASE_URL = 'https://financialmodelingprep.com/api/v3';

// -------------------- MOCK DATA GENERATORS --------------------

function getMockCompanyProfile(ticker: string): CompanyProfile {
  const companies: Record<string, Partial<CompanyProfile>> = {
    AAPL: {
      name: 'Apple Inc.',
      sector: 'Technology',
      industry: 'Consumer Electronics',
      description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.',
      ceo: 'Tim Cook',
      employees: 164000,
      headquarters: 'Cupertino, California',
      ipoDate: '1980-12-12',
    },
    MSFT: {
      name: 'Microsoft Corporation',
      sector: 'Technology',
      industry: 'Software - Infrastructure',
      description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.',
      ceo: 'Satya Nadella',
      employees: 221000,
      headquarters: 'Redmond, Washington',
      ipoDate: '1986-03-13',
    },
    GOOGL: {
      name: 'Alphabet Inc.',
      sector: 'Communication Services',
      industry: 'Internet Content & Information',
      description: 'Alphabet Inc. offers various products and platforms in the United States, Europe, the Middle East, Africa, the Asia-Pacific, Canada, and Latin America.',
      ceo: 'Sundar Pichai',
      employees: 190234,
      headquarters: 'Mountain View, California',
      ipoDate: '2004-08-19',
    },
    AMZN: {
      name: 'Amazon.com, Inc.',
      sector: 'Consumer Cyclical',
      industry: 'Internet Retail',
      description: 'Amazon.com, Inc. engages in the retail sale of consumer products and subscriptions through online and physical stores.',
      ceo: 'Andy Jassy',
      employees: 1540000,
      headquarters: 'Seattle, Washington',
      ipoDate: '1997-05-15',
    },
    NVDA: {
      name: 'NVIDIA Corporation',
      sector: 'Technology',
      industry: 'Semiconductors',
      description: 'NVIDIA Corporation provides graphics, computing and networking solutions in the United States, Taiwan, China, and internationally.',
      ceo: 'Jensen Huang',
      employees: 29600,
      headquarters: 'Santa Clara, California',
      ipoDate: '1999-01-22',
    },
    META: {
      name: 'Meta Platforms, Inc.',
      sector: 'Communication Services',
      industry: 'Internet Content & Information',
      description: 'Meta Platforms, Inc. engages in the development of products that enable people to connect and share with friends and family.',
      ceo: 'Mark Zuckerberg',
      employees: 86482,
      headquarters: 'Menlo Park, California',
      ipoDate: '2012-05-18',
    },
    TSLA: {
      name: 'Tesla, Inc.',
      sector: 'Consumer Cyclical',
      industry: 'Auto Manufacturers',
      description: 'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems.',
      ceo: 'Elon Musk',
      employees: 140473,
      headquarters: 'Austin, Texas',
      ipoDate: '2010-06-29',
    },
    JPM: {
      name: 'JPMorgan Chase & Co.',
      sector: 'Financial Services',
      industry: 'Banks - Diversified',
      description: 'JPMorgan Chase & Co. operates as a financial services company worldwide.',
      ceo: 'Jamie Dimon',
      employees: 309926,
      headquarters: 'New York, New York',
      ipoDate: '1969-03-05',
    },
  };

  const profile = companies[ticker.toUpperCase()] || {
    name: `${ticker.toUpperCase()} Corporation`,
    sector: 'Technology',
    industry: 'Software',
    description: `${ticker.toUpperCase()} is a publicly traded company.`,
    ceo: 'John Doe',
    employees: 10000,
    headquarters: 'New York, New York',
    ipoDate: '2000-01-01',
  };

  return {
    ticker: ticker.toUpperCase(),
    website: `https://www.${ticker.toLowerCase()}.com`,
    ...profile,
  } as CompanyProfile;
}

function getMockKeyRatios(ticker: string): KeyRatios {
  // Realistic ratios based on actual companies
  const ratioSets: Record<string, Partial<KeyRatios>> = {
    AAPL: {
      peRatio: 28.5,
      pegRatio: 2.1,
      pbRatio: 45.2,
      psRatio: 7.2,
      evToEbitda: 21.5,
      evToRevenue: 7.8,
      grossMargin: 45.5,
      operatingMargin: 29.8,
      netMargin: 25.3,
      roe: 147.2,
      roa: 28.5,
      roic: 56.3,
      currentRatio: 0.98,
      quickRatio: 0.85,
      cashRatio: 0.25,
      debtToEquity: 1.81,
      debtToAssets: 0.32,
      interestCoverage: 29.5,
      assetTurnover: 1.13,
      inventoryTurnover: 33.5,
      receivablesTurnover: 14.2,
      revenueGrowth: 8.1,
      epsGrowth: 10.5,
      netIncomeGrowth: 9.8,
      bookValuePerShare: 3.95,
      freeCashFlowPerShare: 6.42,
      dividendPerShare: 0.96,
      dividendYield: 0.54,
      payoutRatio: 15.2,
    },
    MSFT: {
      peRatio: 35.2,
      pegRatio: 2.4,
      pbRatio: 12.5,
      psRatio: 12.8,
      evToEbitda: 24.2,
      evToRevenue: 13.5,
      grossMargin: 69.8,
      operatingMargin: 44.5,
      netMargin: 35.2,
      roe: 38.5,
      roa: 19.2,
      roic: 28.5,
      currentRatio: 1.77,
      quickRatio: 1.65,
      cashRatio: 0.95,
      debtToEquity: 0.35,
      debtToAssets: 0.18,
      interestCoverage: 45.2,
      assetTurnover: 0.55,
      inventoryTurnover: 12.8,
      receivablesTurnover: 5.2,
      revenueGrowth: 15.2,
      epsGrowth: 18.5,
      netIncomeGrowth: 17.8,
      bookValuePerShare: 29.85,
      freeCashFlowPerShare: 9.42,
      dividendPerShare: 2.96,
      dividendYield: 0.78,
      payoutRatio: 25.5,
    },
    NVDA: {
      peRatio: 62.5,
      pegRatio: 1.2,
      pbRatio: 35.8,
      psRatio: 28.5,
      evToEbitda: 52.3,
      evToRevenue: 32.5,
      grossMargin: 74.5,
      operatingMargin: 62.3,
      netMargin: 55.8,
      roe: 85.5,
      roa: 45.2,
      roic: 68.5,
      currentRatio: 4.15,
      quickRatio: 3.85,
      cashRatio: 2.55,
      debtToEquity: 0.41,
      debtToAssets: 0.18,
      interestCoverage: 132.5,
      assetTurnover: 0.85,
      inventoryTurnover: 5.2,
      receivablesTurnover: 8.5,
      revenueGrowth: 122.5,
      epsGrowth: 168.5,
      netIncomeGrowth: 165.2,
      bookValuePerShare: 14.25,
      freeCashFlowPerShare: 12.85,
      dividendPerShare: 0.16,
      dividendYield: 0.03,
      payoutRatio: 1.2,
    },
    TSLA: {
      peRatio: 72.5,
      pegRatio: 3.5,
      pbRatio: 12.8,
      psRatio: 8.2,
      evToEbitda: 45.2,
      evToRevenue: 8.5,
      grossMargin: 18.2,
      operatingMargin: 8.5,
      netMargin: 7.2,
      roe: 22.5,
      roa: 8.5,
      roic: 12.8,
      currentRatio: 1.72,
      quickRatio: 1.25,
      cashRatio: 0.85,
      debtToEquity: 0.15,
      debtToAssets: 0.08,
      interestCoverage: 25.5,
      assetTurnover: 0.95,
      inventoryTurnover: 5.8,
      receivablesTurnover: 12.5,
      revenueGrowth: 18.8,
      epsGrowth: -22.5,
      netIncomeGrowth: -25.2,
      bookValuePerShare: 19.85,
      freeCashFlowPerShare: 2.15,
      dividendPerShare: 0,
      dividendYield: 0,
      payoutRatio: 0,
    },
  };

  const baseRatios = ratioSets[ticker.toUpperCase()] || {
    peRatio: 20 + Math.random() * 15,
    pegRatio: 1 + Math.random() * 2,
    pbRatio: 2 + Math.random() * 5,
    psRatio: 2 + Math.random() * 5,
    evToEbitda: 10 + Math.random() * 15,
    evToRevenue: 2 + Math.random() * 5,
    grossMargin: 30 + Math.random() * 30,
    operatingMargin: 10 + Math.random() * 20,
    netMargin: 5 + Math.random() * 20,
    roe: 10 + Math.random() * 20,
    roa: 5 + Math.random() * 15,
    roic: 8 + Math.random() * 20,
    currentRatio: 1 + Math.random() * 2,
    quickRatio: 0.8 + Math.random() * 1.5,
    cashRatio: 0.2 + Math.random() * 1,
    debtToEquity: 0.2 + Math.random() * 1,
    debtToAssets: 0.1 + Math.random() * 0.4,
    interestCoverage: 5 + Math.random() * 25,
    assetTurnover: 0.5 + Math.random() * 1,
    inventoryTurnover: 5 + Math.random() * 15,
    receivablesTurnover: 5 + Math.random() * 10,
    revenueGrowth: -5 + Math.random() * 30,
    epsGrowth: -10 + Math.random() * 40,
    netIncomeGrowth: -10 + Math.random() * 40,
    bookValuePerShare: 10 + Math.random() * 50,
    freeCashFlowPerShare: 2 + Math.random() * 10,
    dividendPerShare: Math.random() * 5,
    dividendYield: Math.random() * 4,
    payoutRatio: Math.random() * 60,
  };

  return baseRatios as KeyRatios;
}

function getMockIncomeStatements(ticker: string): IncomeStatement[] {
  const statements: IncomeStatement[] = [];
  const baseRevenue = getBaseRevenue(ticker);

  for (let i = 0; i < 20; i++) {
    // 5 years of quarterly data
    const date = new Date();
    date.setMonth(date.getMonth() - i * 3);

    // Apply growth over time (older = smaller)
    const growthFactor = Math.pow(0.97, i);
    const revenue = baseRevenue * growthFactor * (0.95 + Math.random() * 0.1);
    const grossMargin = 0.35 + Math.random() * 0.2;
    const operatingMargin = 0.15 + Math.random() * 0.15;
    const netMargin = 0.08 + Math.random() * 0.12;

    statements.push({
      date: date.toISOString().split('T')[0],
      revenue: Math.round(revenue),
      costOfRevenue: Math.round(revenue * (1 - grossMargin)),
      grossProfit: Math.round(revenue * grossMargin),
      grossProfitRatio: grossMargin,
      operatingIncome: Math.round(revenue * operatingMargin),
      operatingIncomeRatio: operatingMargin,
      netIncome: Math.round(revenue * netMargin),
      netIncomeRatio: netMargin,
      eps: Number((revenue * netMargin / 1000000000).toFixed(2)),
      epsDiluted: Number((revenue * netMargin / 1000000000 * 0.98).toFixed(2)),
    });
  }

  return statements;
}

function getMockBalanceSheets(ticker: string): BalanceSheet[] {
  const sheets: BalanceSheet[] = [];
  const baseAssets = getBaseAssets(ticker);

  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() - i * 3);

    const growthFactor = Math.pow(0.98, i);
    const totalAssets = baseAssets * growthFactor * (0.95 + Math.random() * 0.1);
    const debtRatio = 0.2 + Math.random() * 0.3;
    const currentRatio = 1 + Math.random() * 1.5;

    const totalLiabilities = totalAssets * debtRatio;
    const totalEquity = totalAssets - totalLiabilities;
    const currentLiabilities = totalLiabilities * 0.4;
    const currentAssets = currentLiabilities * currentRatio;

    sheets.push({
      date: date.toISOString().split('T')[0],
      totalAssets: Math.round(totalAssets),
      totalLiabilities: Math.round(totalLiabilities),
      totalEquity: Math.round(totalEquity),
      totalDebt: Math.round(totalLiabilities * 0.6),
      cash: Math.round(currentAssets * 0.3),
      currentAssets: Math.round(currentAssets),
      currentLiabilities: Math.round(currentLiabilities),
      inventory: Math.round(currentAssets * 0.15),
      receivables: Math.round(currentAssets * 0.25),
      payables: Math.round(currentLiabilities * 0.4),
    });
  }

  return sheets;
}

function getMockCashFlowStatements(ticker: string): CashFlowStatement[] {
  const statements: CashFlowStatement[] = [];
  const baseOCF = getBaseOCF(ticker);

  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() - i * 3);

    const growthFactor = Math.pow(0.97, i);
    const operatingCashFlow = baseOCF * growthFactor * (0.9 + Math.random() * 0.2);
    const capexRatio = 0.15 + Math.random() * 0.15;

    statements.push({
      date: date.toISOString().split('T')[0],
      operatingCashFlow: Math.round(operatingCashFlow),
      capitalExpenditure: Math.round(-operatingCashFlow * capexRatio),
      freeCashFlow: Math.round(operatingCashFlow * (1 - capexRatio)),
      dividendsPaid: Math.round(-operatingCashFlow * 0.1),
      stockRepurchased: Math.round(-operatingCashFlow * 0.2),
    });
  }

  return statements;
}

function getBaseRevenue(ticker: string): number {
  const revenues: Record<string, number> = {
    AAPL: 95000000000,
    MSFT: 56000000000,
    GOOGL: 76000000000,
    AMZN: 143000000000,
    NVDA: 18000000000,
    META: 32000000000,
    TSLA: 25000000000,
    JPM: 40000000000,
  };
  return revenues[ticker.toUpperCase()] || 10000000000;
}

function getBaseAssets(ticker: string): number {
  const assets: Record<string, number> = {
    AAPL: 352000000000,
    MSFT: 411000000000,
    GOOGL: 402000000000,
    AMZN: 527000000000,
    NVDA: 65000000000,
    META: 185000000000,
    TSLA: 95000000000,
    JPM: 3870000000000,
  };
  return assets[ticker.toUpperCase()] || 50000000000;
}

function getBaseOCF(ticker: string): number {
  const ocf: Record<string, number> = {
    AAPL: 28000000000,
    MSFT: 22000000000,
    GOOGL: 25000000000,
    AMZN: 21000000000,
    NVDA: 8000000000,
    META: 15000000000,
    TSLA: 4000000000,
    JPM: 15000000000,
  };
  return ocf[ticker.toUpperCase()] || 3000000000;
}

// -------------------- REAL API FUNCTIONS --------------------

async function fetchFromFMP(endpoint: string): Promise<unknown> {
  const url = `${BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}apikey=${FMP_API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`FMP API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// -------------------- MAIN EXPORT --------------------

/**
 * Fetches complete fundamental data for a stock
 * Uses mock data if FMP_API_KEY is not set
 */
export async function fetchFundamentalData(ticker: string): Promise<FundamentalData> {
  const upperTicker = ticker.toUpperCase();

  // Use mock data if no API key
  if (FMP_API_KEY === 'demo') {
    console.log(`[FMP] Using mock data for ${upperTicker}`);
    return {
      profile: getMockCompanyProfile(upperTicker),
      ratios: getMockKeyRatios(upperTicker),
      incomeStatements: getMockIncomeStatements(upperTicker),
      balanceSheets: getMockBalanceSheets(upperTicker),
      cashFlowStatements: getMockCashFlowStatements(upperTicker),
    };
  }

  try {
    // Fetch all data in parallel
    const [profile, ratios, income, balance, cashflow] = await Promise.all([
      fetchFromFMP(`/profile/${upperTicker}`) as Promise<CompanyProfile[]>,
      fetchFromFMP(`/ratios/${upperTicker}?limit=1`) as Promise<KeyRatios[]>,
      fetchFromFMP(`/income-statement/${upperTicker}?period=quarter&limit=20`) as Promise<IncomeStatement[]>,
      fetchFromFMP(`/balance-sheet-statement/${upperTicker}?period=quarter&limit=20`) as Promise<BalanceSheet[]>,
      fetchFromFMP(`/cash-flow-statement/${upperTicker}?period=quarter&limit=20`) as Promise<CashFlowStatement[]>,
    ]);

    return {
      profile: profile[0],
      ratios: ratios[0],
      incomeStatements: income,
      balanceSheets: balance,
      cashFlowStatements: cashflow,
    };
  } catch (error) {
    console.error(`[FMP] Error fetching data for ${upperTicker}:`, error);
    console.log(`[FMP] Falling back to mock data`);
    return {
      profile: getMockCompanyProfile(upperTicker),
      ratios: getMockKeyRatios(upperTicker),
      incomeStatements: getMockIncomeStatements(upperTicker),
      balanceSheets: getMockBalanceSheets(upperTicker),
      cashFlowStatements: getMockCashFlowStatements(upperTicker),
    };
  }
}

/**
 * Fetches only company profile
 */
export async function fetchCompanyProfile(ticker: string): Promise<CompanyProfile> {
  if (FMP_API_KEY === 'demo') {
    return getMockCompanyProfile(ticker);
  }

  const data = await fetchFromFMP(`/profile/${ticker}`) as CompanyProfile[];
  return data[0];
}

/**
 * Fetches only key ratios
 */
export async function fetchKeyRatios(ticker: string): Promise<KeyRatios> {
  if (FMP_API_KEY === 'demo') {
    return getMockKeyRatios(ticker);
  }

  const data = await fetchFromFMP(`/ratios/${ticker}?limit=1`) as KeyRatios[];
  return data[0];
}

export {
  getMockCompanyProfile,
  getMockKeyRatios,
  getMockIncomeStatements,
  getMockBalanceSheets,
  getMockCashFlowStatements,
};
