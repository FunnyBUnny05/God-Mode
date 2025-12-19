'use client';

import { PriceData, CompanyProfile } from '@/lib/types';
import { formatCurrency, formatPercent, formatVolume, cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Building2, Users, Globe } from 'lucide-react';

interface PriceCardProps {
  priceData: PriceData;
  profile: CompanyProfile;
}

export function PriceCard({ priceData, profile }: PriceCardProps) {
  const isPositive = priceData.change >= 0;

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-white">{priceData.ticker}</h2>
            <span className={cn(
              'px-2 py-1 rounded text-sm font-medium',
              isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            )}>
              {isPositive ? <TrendingUp className="inline h-4 w-4 mr-1" /> : <TrendingDown className="inline h-4 w-4 mr-1" />}
              {formatPercent(priceData.changePercent)}
            </span>
          </div>
          <p className="text-gray-400 mt-1">{profile.name}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-white">
            ${priceData.currentPrice.toFixed(2)}
          </div>
          <div className={cn(
            'text-lg',
            isPositive ? 'text-green-400' : 'text-red-400'
          )}>
            {isPositive ? '+' : ''}{priceData.change.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Company Info */}
      <div className="flex flex-wrap gap-4 mb-4 text-sm">
        <div className="flex items-center gap-2 text-gray-400">
          <Building2 className="h-4 w-4" />
          <span>{profile.sector}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          <span className="text-gray-600">|</span>
          <span>{profile.industry}</span>
        </div>
        {profile.employees && (
          <div className="flex items-center gap-2 text-gray-400">
            <Users className="h-4 w-4" />
            <span>{profile.employees.toLocaleString()} employees</span>
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">Market Cap</div>
          <div className="text-lg font-semibold text-white">
            {formatCurrency(priceData.marketCap)}
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">52W High</div>
          <div className="text-lg font-semibold text-white">
            ${priceData.high52Week.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">
            {formatPercent(((priceData.currentPrice - priceData.high52Week) / priceData.high52Week) * 100)}
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">52W Low</div>
          <div className="text-lg font-semibold text-white">
            ${priceData.low52Week.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">
            {formatPercent(((priceData.currentPrice - priceData.low52Week) / priceData.low52Week) * 100)}
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-sm text-gray-400">Avg Volume</div>
          <div className="text-lg font-semibold text-white">
            {formatVolume(priceData.avgVolume)}
          </div>
        </div>
      </div>
    </div>
  );
}
