'use client';

import { PriceData } from '@/lib/types';

interface Props {
  data: PriceData;
}

export function PriceCard({ data }: Props) {
  const change = data.currentPrice - data.previousClose;
  const changePercent = (change / data.previousClose) * 100;
  const isPositive = change >= 0;

  const formatNumber = (num: number) => {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    return num.toLocaleString();
  };

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white">{data.ticker}</h2>
          <p className="text-gray-400 text-sm">Real-time Price</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-white">
            ${data.currentPrice.toFixed(2)}
          </div>
          <div className={`text-lg font-semibold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
            {isPositive ? '+' : ''}{change.toFixed(2)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="text-gray-400">Day Range</div>
          <div className="text-white font-medium">
            ${data.dayLow.toFixed(2)} - ${data.dayHigh.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="text-gray-400">52W Range</div>
          <div className="text-white font-medium">
            ${data.low52Week.toFixed(2)} - ${data.high52Week.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="text-gray-400">Volume</div>
          <div className="text-white font-medium">{formatNumber(data.volume)}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="text-gray-400">Market Cap</div>
          <div className="text-white font-medium">${formatNumber(data.marketCap)}</div>
        </div>
      </div>
    </div>
  );
}
