'use client';

import { TechnicalIndicators } from '@/lib/types';

interface Props {
  indicators: TechnicalIndicators;
  currentPrice: number;
}

export function IndicatorsCard({ indicators, currentPrice }: Props) {
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'bullish': return 'text-green-400';
      case 'bearish': return 'text-red-400';
      default: return 'text-yellow-400';
    }
  };

  const getRSIColor = (rsi: number) => {
    if (rsi >= 70) return 'text-red-400';
    if (rsi <= 30) return 'text-green-400';
    return 'text-yellow-400';
  };

  const indicatorGroups = [
    {
      title: 'Trend',
      items: [
        { label: 'Trend', value: indicators.trend.toUpperCase(), color: getTrendColor(indicators.trend) },
        { label: 'EMA 20', value: indicators.ema20.toFixed(2), color: currentPrice > indicators.ema20 ? 'text-green-400' : 'text-red-400' },
        { label: 'EMA 50', value: indicators.ema50.toFixed(2), color: currentPrice > indicators.ema50 ? 'text-green-400' : 'text-red-400' },
        { label: 'EMA 200', value: indicators.ema200.toFixed(2), color: currentPrice > indicators.ema200 ? 'text-green-400' : 'text-red-400' },
        { label: 'ADX', value: indicators.adx.toFixed(1), color: indicators.adx > 25 ? 'text-green-400' : 'text-yellow-400' },
      ],
    },
    {
      title: 'Momentum',
      items: [
        { label: 'RSI', value: indicators.rsi.toFixed(1), color: getRSIColor(indicators.rsi) },
        { label: 'MACD', value: indicators.macd.toFixed(3), color: indicators.macd > indicators.macdSignal ? 'text-green-400' : 'text-red-400' },
        { label: 'Signal', value: indicators.macdSignal.toFixed(3), color: 'text-gray-300' },
        { label: 'Stoch K', value: indicators.stochasticK.toFixed(1), color: indicators.stochasticK > 50 ? 'text-green-400' : 'text-red-400' },
        { label: 'Stoch D', value: indicators.stochasticD.toFixed(1), color: 'text-gray-300' },
      ],
    },
    {
      title: 'Volatility',
      items: [
        { label: 'Volatility', value: indicators.volatility.toUpperCase(), color: indicators.volatility === 'high' ? 'text-red-400' : indicators.volatility === 'low' ? 'text-green-400' : 'text-yellow-400' },
        { label: 'ATR', value: indicators.atr.toFixed(2), color: 'text-gray-300' },
        { label: 'BB Upper', value: indicators.bollingerUpper.toFixed(2), color: 'text-gray-300' },
        { label: 'BB Middle', value: indicators.bollingerMiddle.toFixed(2), color: 'text-gray-300' },
        { label: 'BB Lower', value: indicators.bollingerLower.toFixed(2), color: 'text-gray-300' },
      ],
    },
  ];

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4">Technical Indicators</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {indicatorGroups.map((group, idx) => (
          <div key={idx} className="bg-gray-800 rounded-lg p-4">
            <h4 className="text-gray-400 text-sm font-medium mb-3">{group.title}</h4>
            <div className="space-y-2">
              {group.items.map((item, itemIdx) => (
                <div key={itemIdx} className="flex justify-between text-sm">
                  <span className="text-gray-400">{item.label}</span>
                  <span className={`font-medium ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
