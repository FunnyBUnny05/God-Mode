import { NextRequest, NextResponse } from 'next/server';
import { fetchPriceData } from '@/lib/api/polygon';
import { fetchFundamentalData } from '@/lib/api/fmp';
import { calculateAllIndicators } from '@/lib/indicators';
import { calculateConvictionScore } from '@/lib/analyzers/scoring';
import { analyzePhoenix } from '@/lib/analyzers/phoenix';
import { StockAnalysis } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get('ticker');

  if (!ticker) {
    return NextResponse.json({ error: 'Ticker is required' }, { status: 400 });
  }

  try {
    // Fetch data from APIs (mocked for now)
    const [priceData, fundamentalData] = await Promise.all([
      fetchPriceData(ticker.toUpperCase()),
      fetchFundamentalData(ticker.toUpperCase()),
    ]);

    // Calculate technical indicators
    const indicators = calculateAllIndicators(priceData.history);

    // Calculate conviction score
    const { convictionScore, fundamentalScore, technicalScore } = calculateConvictionScore(
      ticker.toUpperCase(),
      fundamentalData,
      priceData,
      indicators
    );

    // Run Phoenix analysis
    const phoenixAnalysis = analyzePhoenix(fundamentalData, priceData, indicators);

    // Build full analysis response
    const analysis: StockAnalysis = {
      ticker: ticker.toUpperCase(),
      timestamp: new Date().toISOString(),
      priceData,
      fundamentalData,
      indicators,
      convictionScore,
      tradingLevels: {
        entry: technicalScore.entryPrice,
        stopLoss: technicalScore.stopLoss,
        target1: technicalScore.target1,
        target2: technicalScore.target2,
        target3: technicalScore.target3,
      },
      fundamentalBreakdown: fundamentalScore.breakdown,
      technicalBreakdown: technicalScore.breakdown,
      phoenixAnalysis: phoenixAnalysis.isPhoenixCandidate ? {
        isCandidate: true,
        score: phoenixAnalysis.overallScore,
        gates: phoenixAnalysis.gates,
        recommendation: phoenixAnalysis.recommendation,
        riskLevel: phoenixAnalysis.riskLevel,
      } : undefined,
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
