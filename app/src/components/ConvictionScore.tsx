'use client';

import { ConvictionScore as ConvictionScoreType } from '@/lib/types';

interface Props {
  score: ConvictionScoreType;
}

export function ConvictionScoreCard({ score }: Props) {
  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'STRONG BUY': return 'bg-green-500';
      case 'BUY': return 'bg-green-400';
      case 'HOLD': return 'bg-yellow-500';
      case 'SELL': return 'bg-red-400';
      case 'STRONG SELL': return 'bg-red-600';
      default: return 'bg-gray-500';
    }
  };

  const getScoreColor = (value: number) => {
    if (value >= 70) return 'text-green-500';
    if (value >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      {/* FINAL CALL - Main Header */}
      <div className="text-center mb-6">
        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Final Call</h2>
        <div className={`inline-block px-8 py-4 rounded-lg ${getRatingColor(score.rating)}`}>
          <span className="text-3xl font-bold text-white">{score.rating}</span>
        </div>
        <div className="mt-4">
          <span className="text-6xl font-bold text-white">{score.overall}</span>
          <span className="text-2xl text-gray-400">/100</span>
        </div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-gray-400">Confidence:</span>
          <span className={`font-semibold ${
            score.confidence === 'HIGH' ? 'text-green-400' :
            score.confidence === 'MEDIUM' ? 'text-yellow-400' : 'text-red-400'
          }`}>
            {score.confidence}
          </span>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Fundamental</div>
          <div className={`text-3xl font-bold ${getScoreColor(score.fundamental)}`}>
            {score.fundamental}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Technical</div>
          <div className={`text-3xl font-bold ${getScoreColor(score.technical)}`}>
            {score.technical}
          </div>
        </div>
      </div>

      {/* Narrative */}
      <div className="bg-gray-800 rounded-lg p-4 mb-4">
        <h3 className="text-gray-400 text-sm mb-2">Analysis Summary</h3>
        <p className="text-white text-sm leading-relaxed">{score.narrative}</p>
      </div>

      {/* Key Signals */}
      <div>
        <h3 className="text-gray-400 text-sm mb-2">Key Signals</h3>
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {score.signals.map((signal, idx) => (
            <div
              key={idx}
              className={`text-xs px-2 py-1 rounded ${
                signal.startsWith('[F]') ? 'bg-blue-900/50 text-blue-300' :
                'bg-purple-900/50 text-purple-300'
              }`}
            >
              {signal}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
