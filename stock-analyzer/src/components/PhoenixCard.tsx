'use client';

import { PhoenixAnalysis } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Flame, CheckCircle, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';

interface PhoenixCardProps {
  analysis: PhoenixAnalysis;
}

export function PhoenixCard({ analysis }: PhoenixCardProps) {
  // Don't render if not a crashed stock
  if (analysis.crashDepth < 40) {
    return null;
  }

  const gateOrder = ['survival', 'quality', 'valueTrap', 'phoenixSignals', 'catalyst'] as const;
  const gateLabels = {
    survival: 'Survival',
    quality: 'Quality',
    valueTrap: 'Value Trap Check',
    phoenixSignals: 'Phoenix Signals',
    catalyst: 'Catalyst',
  };

  return (
    <div className={cn(
      'rounded-xl p-6 border',
      analysis.isPhoenixCandidate
        ? 'bg-orange-900/20 border-orange-500/30'
        : 'bg-gray-800 border-gray-700'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Flame className={cn(
            'h-6 w-6',
            analysis.isPhoenixCandidate ? 'text-orange-500' : 'text-gray-500'
          )} />
          <h3 className="text-xl font-bold text-white">Phoenix Analysis</h3>
        </div>
        <div className={cn(
          'px-3 py-1 rounded-full text-sm font-medium',
          analysis.recoveryPotential === 'HIGH' ? 'bg-green-500/20 text-green-400' :
          analysis.recoveryPotential === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
          analysis.recoveryPotential === 'LOW' ? 'bg-orange-500/20 text-orange-400' :
          'bg-gray-500/20 text-gray-400'
        )}>
          {analysis.recoveryPotential} Recovery Potential
        </div>
      </div>

      {/* Crash Info */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">Crash Depth</div>
          <div className="text-2xl font-bold text-red-400">
            -{analysis.crashDepth.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500">from highs</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">Gates Passed</div>
          <div className="text-2xl font-bold text-white">
            {analysis.gatesPassed}/{analysis.totalGates}
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">Risk/Reward</div>
          <div className={cn(
            'text-2xl font-bold',
            analysis.riskRewardRatio >= 3 ? 'text-green-400' :
            analysis.riskRewardRatio >= 2 ? 'text-yellow-400' : 'text-red-400'
          )}>
            {analysis.riskRewardRatio.toFixed(1)}x
          </div>
        </div>
      </div>

      {/* Gates */}
      <div className="space-y-3 mb-4">
        {gateOrder.map((gateKey) => {
          const gate = analysis.gates[gateKey];
          return (
            <div
              key={gateKey}
              className={cn(
                'rounded-lg p-3 border',
                gate.passed
                  ? 'bg-green-900/20 border-green-500/30'
                  : 'bg-red-900/20 border-red-500/30'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {gate.passed ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <span className="font-medium text-white">
                    Gate {gateOrder.indexOf(gateKey) + 1}: {gateLabels[gateKey]}
                  </span>
                </div>
                <span className={cn(
                  'text-sm font-medium',
                  gate.passed ? 'text-green-400' : 'text-red-400'
                )}>
                  {gate.score.toFixed(0)}/100
                </span>
              </div>

              {/* Gate Checks */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                {gate.checks.map((check, i) => (
                  <div key={i} className="text-sm flex items-start gap-1">
                    <span className={cn(
                      'mt-0.5',
                      check.passed ? 'text-green-500' : 'text-red-500'
                    )}>
                      {check.passed ? '✓' : '✗'}
                    </span>
                    <div>
                      <span className="text-gray-300">{check.name}: </span>
                      <span className="text-gray-400">
                        {typeof check.value === 'number' ? check.value.toFixed(2) : check.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommendation */}
      <div className={cn(
        'rounded-lg p-4 border',
        analysis.isPhoenixCandidate
          ? 'bg-orange-900/30 border-orange-500/30'
          : 'bg-gray-700/50 border-gray-600'
      )}>
        <div className="flex items-center gap-2 mb-2">
          {analysis.isPhoenixCandidate ? (
            <TrendingUp className="h-5 w-5 text-orange-400" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-gray-400" />
          )}
          <span className="font-medium text-white">Recommendation</span>
        </div>
        <p className="text-gray-300 text-sm">{analysis.recommendation}</p>
      </div>
    </div>
  );
}
