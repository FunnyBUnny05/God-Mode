'use client';

import { useState } from 'react';
import {
  SearchBar,
  ConvictionScoreCard,
  PriceCard,
  TradingLevels,
  IndicatorsCard,
  FundamentalsCard,
} from '@/components';
import { StockAnalysis } from '@/lib/types';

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
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Stock Analysis Automation</h1>
          <p className="text-gray-400 mt-1">Comprehensive fundamental and technical analysis with conviction scoring</p>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search */}
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-red-900/50 border border-red-700 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="mt-8 space-y-6">
            {/* Top Row - Price and Conviction Score */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PriceCard data={analysis.priceData} />
              <ConvictionScoreCard score={analysis.convictionScore} />
            </div>

            {/* Trading Levels */}
            <TradingLevels
              currentPrice={analysis.priceData.currentPrice}
              entry={analysis.tradingLevels.entry}
              stopLoss={analysis.tradingLevels.stopLoss}
              target1={analysis.tradingLevels.target1}
              target2={analysis.tradingLevels.target2}
              target3={analysis.tradingLevels.target3}
            />

            {/* Score Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Fundamental Breakdown */}
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4">Fundamental Score Breakdown</h3>
                <div className="space-y-3">
                  {Object.entries(analysis.fundamentalBreakdown).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-4">
                      <span className="text-gray-400 capitalize w-28">{key}</span>
                      <div className="flex-1 bg-gray-800 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${
                            value >= 70 ? 'bg-green-500' :
                            value >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${value}%` }}
                        />
                      </div>
                      <span className="text-white font-medium w-12 text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Breakdown */}
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4">Technical Score Breakdown</h3>
                <div className="space-y-3">
                  {Object.entries(analysis.technicalBreakdown).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-4">
                      <span className="text-gray-400 capitalize w-28">{key}</span>
                      <div className="flex-1 bg-gray-800 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${
                            value >= 70 ? 'bg-green-500' :
                            value >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${value}%` }}
                        />
                      </div>
                      <span className="text-white font-medium w-12 text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Phoenix Analysis (if applicable) */}
            {analysis.phoenixAnalysis && (
              <div className="bg-gray-900 rounded-xl p-6 border border-orange-700">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">🔥</span>
                  <h3 className="text-lg font-semibold text-orange-400">Phoenix Analysis</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    analysis.phoenixAnalysis.riskLevel === 'EXTREME' ? 'bg-red-900 text-red-300' :
                    analysis.phoenixAnalysis.riskLevel === 'HIGH' ? 'bg-orange-900 text-orange-300' :
                    'bg-yellow-900 text-yellow-300'
                  }`}>
                    {analysis.phoenixAnalysis.riskLevel} RISK
                  </span>
                </div>
                <p className="text-white mb-4">{analysis.phoenixAnalysis.recommendation}</p>
                <div className="grid grid-cols-5 gap-2">
                  {analysis.phoenixAnalysis.gates.map((gate, idx) => (
                    <div key={idx} className={`p-3 rounded-lg text-center ${
                      gate.passed ? 'bg-green-900/50' : 'bg-red-900/50'
                    }`}>
                      <div className={`text-lg font-bold ${gate.passed ? 'text-green-400' : 'text-red-400'}`}>
                        {gate.passed ? '✓' : '✗'}
                      </div>
                      <div className="text-xs text-gray-300 mt-1">{gate.name}</div>
                      <div className="text-xs text-gray-500">{gate.score}/100</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Technical Indicators */}
            <IndicatorsCard indicators={analysis.indicators} currentPrice={analysis.priceData.currentPrice} />

            {/* Fundamentals */}
            <FundamentalsCard data={analysis.fundamentalData} />
          </div>
        )}

        {/* Empty State */}
        {!analysis && !isLoading && !error && (
          <div className="mt-16 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-semibold text-gray-300">Enter a ticker to start analysis</h2>
            <p className="text-gray-500 mt-2">Get comprehensive fundamental and technical analysis with a conviction score</p>
          </div>
        )}
      </div>
    </main>
  );
}
