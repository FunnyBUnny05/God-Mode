'use client';

import { FundamentalData } from '@/lib/types';

interface Props {
  data: FundamentalData;
}

export function FundamentalsCard({ data }: Props) {
  const { profile, ratios } = data;

  const getValueColor = (value: number, thresholds: { good: number; bad: number }, higherIsBetter: boolean = true) => {
    if (higherIsBetter) {
      if (value >= thresholds.good) return 'text-green-400';
      if (value <= thresholds.bad) return 'text-red-400';
    } else {
      if (value <= thresholds.good) return 'text-green-400';
      if (value >= thresholds.bad) return 'text-red-400';
    }
    return 'text-yellow-400';
  };

  const sections = [
    {
      title: 'Valuation',
      items: [
        { label: 'P/E Ratio', value: ratios.peRatio.toFixed(1), color: getValueColor(ratios.peRatio, { good: 20, bad: 40 }, false) },
        { label: 'PEG Ratio', value: ratios.pegRatio.toFixed(2), color: getValueColor(ratios.pegRatio, { good: 1, bad: 2 }, false) },
        { label: 'P/B Ratio', value: ratios.pbRatio.toFixed(1), color: getValueColor(ratios.pbRatio, { good: 3, bad: 10 }, false) },
        { label: 'EV/EBITDA', value: ratios.evToEbitda.toFixed(1), color: getValueColor(ratios.evToEbitda, { good: 15, bad: 25 }, false) },
      ],
    },
    {
      title: 'Profitability',
      items: [
        { label: 'Gross Margin', value: `${ratios.grossMargin.toFixed(1)}%`, color: getValueColor(ratios.grossMargin, { good: 40, bad: 20 }) },
        { label: 'Operating Margin', value: `${ratios.operatingMargin.toFixed(1)}%`, color: getValueColor(ratios.operatingMargin, { good: 20, bad: 10 }) },
        { label: 'Net Margin', value: `${ratios.netMargin.toFixed(1)}%`, color: getValueColor(ratios.netMargin, { good: 15, bad: 5 }) },
        { label: 'ROE', value: `${ratios.roe.toFixed(1)}%`, color: getValueColor(ratios.roe, { good: 20, bad: 10 }) },
        { label: 'ROIC', value: `${ratios.roic.toFixed(1)}%`, color: getValueColor(ratios.roic, { good: 15, bad: 8 }) },
      ],
    },
    {
      title: 'Growth',
      items: [
        { label: 'Revenue Growth', value: `${ratios.revenueGrowth.toFixed(1)}%`, color: getValueColor(ratios.revenueGrowth, { good: 15, bad: 0 }) },
        { label: 'EPS Growth', value: `${ratios.epsGrowth.toFixed(1)}%`, color: getValueColor(ratios.epsGrowth, { good: 15, bad: 0 }) },
        { label: 'FCF/Share', value: `$${ratios.freeCashFlowPerShare.toFixed(2)}`, color: getValueColor(ratios.freeCashFlowPerShare, { good: 5, bad: 0 }) },
        { label: 'Div Yield', value: `${ratios.dividendYield.toFixed(2)}%`, color: 'text-gray-300' },
      ],
    },
    {
      title: 'Financial Health',
      items: [
        { label: 'Current Ratio', value: ratios.currentRatio.toFixed(2), color: getValueColor(ratios.currentRatio, { good: 1.5, bad: 1 }) },
        { label: 'Quick Ratio', value: ratios.quickRatio.toFixed(2), color: getValueColor(ratios.quickRatio, { good: 1, bad: 0.5 }) },
        { label: 'Debt/Equity', value: ratios.debtToEquity.toFixed(2), color: getValueColor(ratios.debtToEquity, { good: 0.5, bad: 1.5 }, false) },
        { label: 'Interest Cov.', value: ratios.interestCoverage.toFixed(1), color: getValueColor(ratios.interestCoverage, { good: 10, bad: 3 }) },
      ],
    },
  ];

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      {/* Company Info */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">{profile.name}</h3>
        <div className="flex gap-4 text-sm text-gray-400 mt-1">
          <span>{profile.sector}</span>
          <span>•</span>
          <span>{profile.industry}</span>
          <span>•</span>
          <span>{profile.headquarters}</span>
        </div>
        <p className="text-gray-500 text-sm mt-2">
          {profile.employees?.toLocaleString()} employees
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-gray-800 rounded-lg p-4">
            <h4 className="text-gray-400 text-sm font-medium mb-3">{section.title}</h4>
            <div className="space-y-2">
              {section.items.map((item, itemIdx) => (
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
