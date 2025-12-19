'use client';

interface Props {
  currentPrice: number;
  entry: number;
  stopLoss: number;
  target1: number;
  target2: number;
  target3: number;
}

export function TradingLevels({ currentPrice, entry, stopLoss, target1, target2, target3 }: Props) {
  const risk = entry - stopLoss;
  const reward1 = target1 - entry;
  const reward2 = target2 - entry;
  const reward3 = target3 - entry;

  const riskReward1 = (reward1 / risk).toFixed(1);
  const riskReward2 = (reward2 / risk).toFixed(1);
  const riskReward3 = (reward3 / risk).toFixed(1);

  const levels = [
    { label: 'Target 3', value: target3, color: 'text-green-400', bgColor: 'bg-green-900/30', rr: riskReward3 },
    { label: 'Target 2', value: target2, color: 'text-green-400', bgColor: 'bg-green-900/30', rr: riskReward2 },
    { label: 'Target 1', value: target1, color: 'text-green-400', bgColor: 'bg-green-900/30', rr: riskReward1 },
    { label: 'Entry', value: entry, color: 'text-blue-400', bgColor: 'bg-blue-900/30' },
    { label: 'Current', value: currentPrice, color: 'text-white', bgColor: 'bg-gray-700' },
    { label: 'Stop Loss', value: stopLoss, color: 'text-red-400', bgColor: 'bg-red-900/30' },
  ].sort((a, b) => b.value - a.value);

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4">Trading Levels</h3>

      <div className="space-y-2">
        {levels.map((level, idx) => (
          <div
            key={idx}
            className={`flex justify-between items-center px-4 py-3 rounded-lg ${level.bgColor}`}
          >
            <div className="flex items-center gap-3">
              <span className={`font-medium ${level.color}`}>{level.label}</span>
              {'rr' in level && (
                <span className="text-xs text-gray-400">R:R {level.rr}</span>
              )}
            </div>
            <span className={`font-bold ${level.color}`}>${level.value.toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Risk per share:</span>
            <span className="text-red-400 ml-2">${risk.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-gray-400">Max Reward:</span>
            <span className="text-green-400 ml-2">${reward3.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
