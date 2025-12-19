import { NextRequest, NextResponse } from 'next/server';
import { fetchPriceData } from '@/lib/api/polygon';
import { fetchFundamentalData } from '@/lib/api/fmp';
import { calculateAllIndicators } from '@/lib/indicators';
import { calculateConvictionScore } from '@/lib/analyzers/scoring';
import { analyzePhoenixCandidate } from '@/lib/analyzers/phoenix';
import { StockAnalysis } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get('ticker');

  if (!ticker) {
    return NextResponse.json(
      { error: 'Ticker parameter is required' },
      { status: 400 }
    );
  }

  try {
    // Fetch data in parallel
    const [priceData, fundamentalData] = await Promise.all([
      fetchPriceData(ticker),
      fetchFundamentalData(ticker),
    ]);

    // Calculate technical indicators
    const technicalIndicators = calculateAllIndicators(priceData.historicalPrices);

    // Calculate conviction score (includes fundamental and technical scores)
    const convictionScore = calculateConvictionScore(
      priceData,
      fundamentalData,
      technicalIndicators
    );

    // Check for Phoenix candidate
    const phoenixAnalysis = analyzePhoenixCandidate(
      priceData,
      fundamentalData,
      technicalIndicators
    );

    // Compile full analysis
    const analysis: StockAnalysis = {
      ticker: ticker.toUpperCase(),
      analyzedAt: new Date().toISOString(),
      priceData,
      fundamentalData,
      technicalIndicators,
      convictionScore,
      phoenixAnalysis: phoenixAnalysis.crashDepth >= 40 ? phoenixAnalysis : undefined,
    };

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze stock' },
      { status: 500 }
    );
  }
}
