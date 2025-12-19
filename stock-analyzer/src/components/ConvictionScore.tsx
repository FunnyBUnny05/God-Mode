'use client';

import { ConvictionScore as ConvictionScoreType } from '@/lib/types';
import { cn, getScoreColor, getRatingColor } from '@/lib/utils';
import { TrendingUp, TrendingDown, AlertTriangle, Target, Shield } from 'lucide-react';

interface ConvictionScoreProps {
  score: ConvictionScoreType;
}

export function ConvictionScoreCard({ score }: ConvictionScoreProps) {
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Main Score */}
      <div className="text-center mb-6">
        <div className="text-6xl font-bold mb-2">
          <span className={getScoreColor(score.overallScore)}>
            {score.overallScore}
          </span>
          <span className="text-gray-500 text-2xl">/100</span>
        </div>

        <div className={cn(
          'inline-block px-4 py-2 rounded-lg font-bold text-lg',
          getRatingColor(score.rating)
        )}>
          {score.rating}
        </div>

        <div className="mt-2 flex items-center justify-center gap-4 text-sm">
          <span className="text-gray-400">
            Confidence: <span className="text-white font-medium">{score.confidence}</span>
          </span>
          <span className="text-gray-400">
            Risk: <span className={cn(
              'font-medium',
              score.riskLevel === 'LOW' ? 'text-green-500' :
              score.riskLevel === 'MEDIUM' ? 'text-yellow-500' :
              score.riskLevel === 'HIGH' ? 'text-orange-500' : 'text-red-500'
            )}>{score.riskLevel}</span>
          </span>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-700/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-1">Fundamental Score</div>
          <div className="flex items-baseline gap-2">
            <span className={cn('text-2xl font-bold', getScoreColor(score.fundamentalScore.percentageScore))}>
              {score.fundamentalScore.percentageScore}
            </span>
            <span className="text-gray-500">/100</span>
            <span className={cn(
              'ml-auto text-lg font-medium',
              score.fundamentalScore.grade.startsWith('A') ? 'text-green-500' :
              score.fundamentalScore.grade.startsWith('B') ? 'text-blue-500' :
              score.fundamentalScore.grade.startsWith('C') ? 'text-yellow-500' : 'text-red-500'
            )}>
              {score.fundamentalScore.grade}
            </span>
          </div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-1">Technical Score</div>
          <div className="flex items-baseline gap-2">
            <span className={cn('text-2xl font-bold', getScoreColor(score.technicalScore.percentageScore))}>
              {score.technicalScore.percentageScore}
            </span>
            <span className="text-gray-500">/100</span>
            <span className={cn(
              'ml-auto text-lg font-medium',
              score.technicalScore.grade.startsWith('A') ? 'text-green-500' :
              score.technicalScore.grade.startsWith('B') ? 'text-blue-500' :
              score.technicalScore.grade.startsWith('C') ? 'text-yellow-500' : 'text-red-500'
            )}>
              {score.technicalScore.grade}
            </span>
          </div>
        </div>
      </div>

      {/* Recommendation */}
      <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Target className="h-5 w-5 text-blue-400" />
          <span className="font-medium text-blue-400">Trade Recommendation</span>
        </div>
        <p className="text-white mb-3">{score.recommendation.action}</p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Entry: </span>
            <span className="text-white font-medium">${score.recommendation.entryPrice}</span>
          </div>
          <div>
            <span className="text-gray-400">Stop Loss: </span>
            <span className="text-red-400 font-medium">${score.recommendation.stopLoss}</span>
          </div>
          <div>
            <span className="text-gray-400">Target 1: </span>
            <span className="text-green-400 font-medium">${score.recommendation.target1}</span>
          </div>
          <div>
            <span className="text-gray-400">Target 2: </span>
            <span className="text-green-400 font-medium">${score.recommendation.target2}</span>
          </div>
        </div>
        <div className="mt-3 text-sm">
          <span className="text-gray-400">Position Size: </span>
          <span className="text-white">{score.recommendation.positionSize}</span>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium text-green-500">Strengths</span>
          </div>
          <ul className="space-y-1">
            {score.strengths.slice(0, 3).map((strength, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-green-500 mt-1">+</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="h-4 w-4 text-red-500" />
            <span className="text-sm font-medium text-red-500">Weaknesses</span>
          </div>
          <ul className="space-y-1">
            {score.weaknesses.slice(0, 3).map((weakness, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-red-500 mt-1">-</span>
                <span>{weakness}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Catalysts & Risks */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium text-blue-500">Catalysts</span>
          </div>
          <ul className="space-y-1">
            {score.catalysts.slice(0, 2).map((catalyst, i) => (
              <li key={i} className="text-sm text-gray-300">{catalyst}</li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <span className="text-sm font-medium text-orange-500">Key Risks</span>
          </div>
          <ul className="space-y-1">
            {score.risks.slice(0, 2).map((risk, i) => (
              <li key={i} className="text-sm text-gray-300">{risk}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
