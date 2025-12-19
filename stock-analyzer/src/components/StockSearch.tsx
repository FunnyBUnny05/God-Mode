'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

interface StockSearchProps {
  onSearch: (ticker: string) => void;
  isLoading?: boolean;
}

export function StockSearch({ onSearch, isLoading }: StockSearchProps) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticker.trim()) {
      onSearch(ticker.trim().toUpperCase());
    }
  };

  const popularTickers = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA'];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            placeholder="Enter stock ticker (e.g., AAPL)"
            className="w-full pl-12 pr-24 py-4 bg-gray-800 border border-gray-700 rounded-xl
                     text-white placeholder-gray-400 focus:outline-none focus:ring-2
                     focus:ring-blue-500 focus:border-transparent text-lg"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !ticker.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2
                     bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600
                     text-white font-medium rounded-lg transition-colors"
          >
            {isLoading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        <span className="text-gray-400 text-sm">Quick picks:</span>
        {popularTickers.map((t) => (
          <button
            key={t}
            onClick={() => {
              setTicker(t);
              onSearch(t);
            }}
            disabled={isLoading}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300
                     text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
