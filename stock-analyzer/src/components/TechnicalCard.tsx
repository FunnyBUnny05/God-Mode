'use client';

import { TechnicalScore, TechnicalIndicators } from '@/lib/types';
import { cn, getScoreColor } from '@/lib/utils';
import { ChevronDown, ChevronUp, TrendingUp, Activity, BarChart3, Volume2 } from 'lucide-react';
import { useState } from 'react';

interface TechnicalCardProps {
  score: TechnicalScore;
  indicators: TechnicalIndicators;
  currentPrice: number;
}

export function TechnicalCard({ score, indicators, currentPrice }: TechnicalCardProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const sections = [
    { key: 'trend', label: 'Trend', icon: TrendingUp, components: score.components.trend },
    { key: 'momentum', label: 'Momentum', icon: Activity, components: score.components.momentum },
    { key: 'volatility', label: 'Volatility', icon: BarChart3, components: score.components.volatility },
    { key: 'volume', label: 'Volume', icon: Volume2, components: score.components.volume },
    { key: 'priceAction', label: 'Price Action', icon: TrendingUp, components: score.components.priceAction },
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">Technical Analysis</h3>
        <div className="flex items-center gap-2">
          <span className={cn('text-2xl font-bold', getScoreColor(score.percentageScore))}>
            {score.percentageScore}
          </span>
          <span className="text-gray-500">/100</span>
          <span className={cn(
            'ml-2 px-2 py-1 rounded text-sm font-bold',
            score.grade.startsWith('A') ? 'bg-green-500/20 text-green-400' :
            score.grade.startsWith('B') ? 'bg-blue-500/20 text-blue-400' :
            score.grade.startsWith('C') ? 'bg-yellow-500/20 text-yellow-400' :
            'bg-red-500/20 text-red-400'
          )}>
            {score.grade}
          </span>
        </div>
      </div>

      {/* Summary */}
      <p className="text-gray-300 text-sm mb-4">{score.summary}</p>

      {/* Key Indicators Quick View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">RSI (14)</div>
          <div className={cn(
            'text-lg font-semibold',
            indicators.rsi14 > 70 ? 'text-red-400' :
            indicators.rsi14 < 30 ? 'text-green-400' : 'text-white'
          )}>
            {indicators.rsi14.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500">
            {indicators.rsi14 > 70 ? 'Overbought' :
             indicators.rsi14 < 30 ? 'Oversold' : 'Neutral'}
          </div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">MACD</div>
          <div className={cn(
            'text-lg font-semibold',
            indicators.macd.histogram > 0 ? 'text-green-400' : 'text-red-400'
          )}>
            {indicators.macd.histogram > 0 ? 'Bullish' : 'Bearish'}
          </div>
          <div className="text-xs text-gray-500">
            Hist: {indicators.macd.histogram.toFixed(4)}
          </div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Trend</div>
          <div className={cn(
            'text-lg font-semibold',
            currentPrice > indicators.ema200 ? 'text-green-400' : 'text-red-400'
          )}>
            {currentPrice > indicators.ema200 ? 'Uptrend' : 'Downtrend'}
          </div>
          <div className="text-xs text-gray-500">
            vs 200 EMA
          </div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">ADX</div>
          <div className="text-lg font-semibold text-white">
            {indicators.adx.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 capitalize">
            {indicators.trendStrength} trend
          </div>
        </div>
      </div>

      {/* Moving Averages */}
      <div className="bg-gray-700/30 rounded-lg p-3 mb-4">
        <div className="text-sm font-medium text-gray-300 mb-2">Moving Averages</div>
        <div className="grid grid-cols-4 gap-2 text-sm">
          <div className="text-center">
            <div className="text-gray-400">10 EMA</div>
            <div className={cn(
              'font-medium',
              currentPrice > indicators.ema10 ? 'text-green-400' : 'text-red-400'
            )}>
              ${indicators.ema10.toFixed(2)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-gray-400">20 EMA</div>
            <div className={cn(
              'font-medium',
              currentPrice > indicators.ema20 ? 'text-green-400' : 'text-red-400'
            )}>
              ${indicators.ema20.toFixed(2)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-gray-400">50 EMA</div>
            <div className={cn(
              'font-medium',
              currentPrice > indicators.ema50 ? 'text-green-400' : 'text-red-400'
            )}>
              ${indicators.ema50.toFixed(2)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-gray-400">200 EMA</div>
            <div className={cn(
              'font-medium',
              currentPrice > indicators.ema200 ? 'text-green-400' : 'text-red-400'
            )}>
              ${indicators.ema200.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Support & Resistance */}
      <div className="bg-gray-700/30 rounded-lg p-3 mb-4">
        <div className="text-sm font-medium text-gray-300 mb-2">Support & Resistance</div>
        <div className="grid grid-cols-5 gap-2 text-sm text-center">
          <div>
            <div className="text-green-400">R2</div>
            <div className="font-medium text-white">${indicators.resistance2}</div>
          </div>
          <div>
            <div className="text-green-300">R1</div>
            <div className="font-medium text-white">${indicators.resistance1}</div>
          </div>
          <div>
            <div className="text-yellow-400">Pivot</div>
            <div className="font-medium text-white">${indicators.pivotPoint}</div>
          </div>
          <div>
            <div className="text-red-300">S1</div>
            <div className="font-medium text-white">${indicators.support1}</div>
          </div>
          <div>
            <div className="text-red-400">S2</div>
            <div className="font-medium text-white">${indicators.support2}</div>
          </div>
        </div>
      </div>

      {/* Expandable Sections */}
      <div className="space-y-2">
        {sections.map(({ key, label, icon: Icon, components }) => {
          const sectionScore = components.reduce((sum, c) => sum + c.weightedScore, 0);
          const isExpanded = expandedSection === key;

          return (
            <div key={key} className="border border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection(key)}
                className="w-full flex items-center justify-between p-3 bg-gray-700/30 hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-gray-400" />
                  <span className="font-medium text-white">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn('font-semibold', getScoreColor(sectionScore))}>
                    {sectionScore.toFixed(0)}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="p-3 space-y-2">
                  {components.map((comp, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            'w-2 h-2 rounded-full',
                            comp.signal === 'bullish' ? 'bg-green-500' :
                            comp.signal === 'bearish' ? 'bg-red-500' : 'bg-yellow-500'
                          )} />
                          <span className="text-gray-300">{comp.name}</span>
                        </div>
                        <div className="text-xs text-gray-500 ml-4">{comp.reason}</div>
                      </div>
                      <div className="text-right ml-4">
                        <div className={cn('font-medium', getScoreColor(comp.score))}>
                          {comp.score.toFixed(0)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
