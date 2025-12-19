'use client';

import { FundamentalScore, KeyRatios } from '@/lib/types';
import { cn, getScoreColor, formatPercent } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface FundamentalsCardProps {
  score: FundamentalScore;
  ratios: KeyRatios;
}

export function FundamentalsCard({ score, ratios }: FundamentalsCardProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const sections = [
    { key: 'valuation', label: 'Valuation', components: score.components.valuation },
    { key: 'profitability', label: 'Profitability', components: score.components.profitability },
    { key: 'growth', label: 'Growth', components: score.components.growth },
    { key: 'financialHealth', label: 'Financial Health', components: score.components.financialHealth },
    { key: 'efficiency', label: 'Efficiency', components: score.components.efficiency },
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">Fundamental Analysis</h3>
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

      {/* Key Ratios Quick View */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">P/E</div>
          <div className="text-sm font-semibold text-white">{ratios.peRatio.toFixed(1)}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">P/B</div>
          <div className="text-sm font-semibold text-white">{ratios.pbRatio.toFixed(1)}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">ROE</div>
          <div className="text-sm font-semibold text-white">{ratios.roe.toFixed(1)}%</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">D/E</div>
          <div className="text-sm font-semibold text-white">{ratios.debtToEquity.toFixed(2)}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">Rev Growth</div>
          <div className={cn(
            'text-sm font-semibold',
            ratios.revenueGrowth >= 0 ? 'text-green-400' : 'text-red-400'
          )}>
            {formatPercent(ratios.revenueGrowth)}
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-400">Net Margin</div>
          <div className="text-sm font-semibold text-white">{ratios.netMargin.toFixed(1)}%</div>
        </div>
      </div>

      {/* Expandable Sections */}
      <div className="space-y-2">
        {sections.map(({ key, label, components }) => {
          const sectionScore = components.reduce((sum, c) => sum + c.weightedScore, 0);
          const isExpanded = expandedSection === key;

          return (
            <div key={key} className="border border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection(key)}
                className="w-full flex items-center justify-between p-3 bg-gray-700/30 hover:bg-gray-700/50 transition-colors"
              >
                <span className="font-medium text-white">{label}</span>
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
                        <div className="text-xs text-gray-500">
                          {typeof comp.value === 'number' ? comp.value.toFixed(2) : comp.value}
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
