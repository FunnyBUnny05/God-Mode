'use client';

import { OHLCV, TechnicalIndicators } from '@/lib/types';
import { calculateEMASeries } from '@/lib/indicators';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';
import { useState } from 'react';

interface PriceChartProps {
  data: OHLCV[];
  indicators: TechnicalIndicators;
}

type TimeRange = '1M' | '3M' | '6M' | '1Y' | '5Y';

export function PriceChart({ data, indicators }: PriceChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const [showEMAs, setShowEMAs] = useState(true);

  // Filter data based on time range
  const getFilteredData = () => {
    const now = new Date();
    let cutoffDate = new Date();

    switch (timeRange) {
      case '1M':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3M':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6M':
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case '1Y':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      case '5Y':
        cutoffDate.setFullYear(now.getFullYear() - 5);
        break;
    }

    return data.filter((d) => new Date(d.date) >= cutoffDate);
  };

  const filteredData = getFilteredData();

  // Calculate EMAs for the chart
  const closePrices = filteredData.map((d) => d.close);
  const ema20Series = calculateEMASeries(closePrices, 20);
  const ema50Series = calculateEMASeries(closePrices, 50);

  // Prepare chart data
  const chartData = filteredData.map((d, i) => ({
    date: d.date,
    price: d.close,
    high: d.high,
    low: d.low,
    volume: d.volume,
    ema20: i >= 19 ? ema20Series[i - 19] : null,
    ema50: i >= 49 ? ema50Series[i - 49] : null,
  }));

  // Calculate min/max for Y axis
  const prices = chartData.map((d) => d.price);
  const minPrice = Math.min(...prices) * 0.95;
  const maxPrice = Math.max(...prices) * 1.05;

  const timeRanges: TimeRange[] = ['1M', '3M', '6M', '1Y', '5Y'];

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">Price Chart</h3>
        <div className="flex items-center gap-4">
          {/* Time Range Selector */}
          <div className="flex gap-1">
            {timeRanges.map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* EMA Toggle */}
          <button
            onClick={() => setShowEMAs(!showEMAs)}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              showEMAs
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            EMAs
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="date"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickLine={{ stroke: '#4b5563' }}
              axisLine={{ stroke: '#4b5563' }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
              interval="preserveStartEnd"
              minTickGap={50}
            />

            <YAxis
              domain={[minPrice, maxPrice]}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickLine={{ stroke: '#4b5563' }}
              axisLine={{ stroke: '#4b5563' }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              width={60}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#fff',
              }}
              labelFormatter={(label) => new Date(label).toLocaleDateString()}
              formatter={(value: number, name: string) => {
                if (name === 'price') return [`$${value.toFixed(2)}`, 'Price'];
                if (name === 'ema20') return [`$${value.toFixed(2)}`, '20 EMA'];
                if (name === 'ema50') return [`$${value.toFixed(2)}`, '50 EMA'];
                return [value, name];
              }}
            />

            {/* Price Area */}
            <Area
              type="monotone"
              dataKey="price"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#priceGradient)"
            />

            {/* EMAs */}
            {showEMAs && (
              <>
                <Line
                  type="monotone"
                  dataKey="ema20"
                  stroke="#a855f7"
                  strokeWidth={1.5}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="ema50"
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  dot={false}
                  connectNulls
                />
              </>
            )}

            {/* Current Price Reference */}
            <ReferenceLine
              y={chartData[chartData.length - 1]?.price}
              stroke="#22c55e"
              strokeDasharray="5 5"
              label={{
                value: `$${chartData[chartData.length - 1]?.price.toFixed(2)}`,
                fill: '#22c55e',
                fontSize: 12,
                position: 'right',
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-blue-500"></div>
          <span className="text-gray-400">Price</span>
        </div>
        {showEMAs && (
          <>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-purple-500"></div>
              <span className="text-gray-400">20 EMA</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-amber-500"></div>
              <span className="text-gray-400">50 EMA</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
