'use client';

import { useState } from 'react';
import { StockAnalysis } from '@/lib/types';
import { StockSearch } from '@/components/StockSearch';
import { PriceCard } from '@/components/PriceCard';
import { ConvictionScoreCard } from '@/components/ConvictionScore';
import { FundamentalsCard } from '@/components/FundamentalsCard';
import { TechnicalCard } from '@/components/TechnicalCard';
import { PriceChart } from '@/components/PriceChart';
import { PhoenixCard } from '@/components/PhoenixCard';
import { BarChart3, TrendingUp, Activity, Flame } from 'lucide-react';

export default function Home() {
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (ticker: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/analyze?ticker=${ticker}`);

      if (!response.ok) {
        throw new Error('Failed to analyze stock');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setAnalysis(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-blue-500" />
              <h1 className="text-2xl font-bold">Stock Analyzer</h1>
            </div>
            <div className="text-sm text-gray-400">
              AI-Powered Stock Analysis
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Comprehensive Stock Analysis
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Enter any stock ticker to get a complete fundamental and technical analysis
              with AI-powered conviction scoring.
            </p>
          </div>

          <StockSearch onSearch={handleSearch} isLoading={isLoading} />
        </section>

        {/* Error State */}
        {error && (
          <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-6 text-center mb-8">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-400">Analyzing stock...</p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && !isLoading && (
          <div className="space-y-6">
            {/* Price Card */}
            <PriceCard
              priceData={analysis.priceData}
              profile={analysis.fundamentalData.profile}
            />

            {/* Conviction Score */}
            <ConvictionScoreCard score={analysis.convictionScore} />

            {/* Price Chart */}
            <PriceChart
              data={analysis.priceData.historicalPrices}
              indicators={analysis.technicalIndicators}
            />

            {/* Analysis Tabs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Fundamentals */}
              <FundamentalsCard
                score={analysis.convictionScore.fundamentalScore}
                ratios={analysis.fundamentalData.ratios}
              />

              {/* Technicals */}
              <TechnicalCard
                score={analysis.convictionScore.technicalScore}
                indicators={analysis.technicalIndicators}
                currentPrice={analysis.priceData.currentPrice}
              />
            </div>

            {/* Phoenix Analysis (if applicable) */}
            {analysis.phoenixAnalysis && (
              <PhoenixCard analysis={analysis.phoenixAnalysis} />
            )}

            {/* Quick Stats Footer */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Sector</span>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {analysis.fundamentalData.profile.sector}
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                    <Activity className="h-5 w-5" />
                    <span>Sector Rank</span>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    Top {100 - analysis.convictionScore.sectorComparison.percentileRank}%
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>vs Sector P/E</span>
                  </div>
                  <p className={`text-lg font-semibold ${
                    analysis.convictionScore.sectorComparison.vsIndustryPE > 0
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}>
                    {analysis.convictionScore.sectorComparison.vsIndustryPE > 0 ? '+' : ''}
                    {analysis.convictionScore.sectorComparison.vsIndustryPE.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                    <Flame className="h-5 w-5" />
                    <span>Phoenix Status</span>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {analysis.phoenixAnalysis?.isPhoenixCandidate
                      ? 'Candidate'
                      : 'Not Applicable'}
                  </p>
                </div>
              </div>
            </div>

            {/* Analysis Timestamp */}
            <p className="text-center text-sm text-gray-500">
              Analysis generated at {new Date(analysis.analyzedAt).toLocaleString()}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!analysis && !isLoading && !error && (
          <div className="text-center py-20">
            <BarChart3 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              Enter a ticker symbol above to start your analysis
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
          <p>
            Stock Analyzer - Built with Next.js, TypeScript, and AI
          </p>
          <p className="mt-2 text-xs">
            Note: Using mock data for development. Connect real APIs for live data.
          </p>
        </div>
      </footer>
    </main>
  );
}
