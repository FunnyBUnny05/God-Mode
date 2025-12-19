# Stock Analysis Automation - Complete Specifications

## Overview
A stock analysis app that combines fundamental and technical analysis to produce a **FINAL CALL** conviction score (STRONG BUY to STRONG SELL).

---

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **APIs:** Polygon.io (prices), Financial Modeling Prep (fundamentals)

---

## Project Structure
```
app/
├── src/
│   ├── app/
│   │   ├── api/analyze/route.ts    # API endpoint
│   │   ├── page.tsx                # Main UI
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── SearchBar.tsx           # Ticker input
│   │   ├── ConvictionScore.tsx     # FINAL CALL display
│   │   ├── PriceCard.tsx           # Price info
│   │   ├── TradingLevels.tsx       # Entry/Stop/Targets
│   │   ├── IndicatorsCard.tsx      # Technical indicators
│   │   └── FundamentalsCard.tsx    # Company metrics
│   └── lib/
│       ├── types/index.ts          # TypeScript interfaces
│       ├── api/
│       │   ├── polygon.ts          # Price data fetcher
│       │   └── fmp.ts              # Fundamental data fetcher
│       ├── indicators/index.ts     # Technical calculations
│       └── analyzers/
│           ├── fundamental.ts      # Fundamental scoring
│           ├── technical.ts        # Technical scoring
│           ├── scoring.ts          # Combined conviction score
│           └── phoenix.ts          # Crashed stock analysis
```

---

## Technical Indicators

### 1. Simple Moving Average (SMA)
```
SMA = (P1 + P2 + ... + Pn) / n
where P = closing price, n = period
```

### 2. Exponential Moving Average (EMA)
```
Multiplier = 2 / (period + 1)
EMA = (Price - Previous EMA) × Multiplier + Previous EMA
First EMA = SMA of first 'period' prices
```
**Periods used:** 20, 50, 200

### 3. Relative Strength Index (RSI)
```
RS = Average Gain / Average Loss (over 14 periods)
RSI = 100 - (100 / (1 + RS))

Interpretation:
- RSI > 70 = Overbought
- RSI < 30 = Oversold
- RSI 50-70 = Bullish momentum
- RSI 30-50 = Bearish momentum
```

### 4. MACD (Moving Average Convergence Divergence)
```
MACD Line = EMA(12) - EMA(26)
Signal Line = EMA(9) of MACD Line
Histogram = MACD Line - Signal Line

Bullish: MACD > Signal (histogram positive)
Bearish: MACD < Signal (histogram negative)
```

### 5. ATR (Average True Range)
```
True Range = MAX of:
  - Current High - Current Low
  - |Current High - Previous Close|
  - |Current Low - Previous Close|

ATR = SMA(True Range, 14)
```

### 6. ADX (Average Directional Index)
```
+DM = Current High - Previous High (if positive and > -DM, else 0)
-DM = Previous Low - Current Low (if positive and > +DM, else 0)

+DI = 100 × EMA(+DM) / ATR
-DI = 100 × EMA(-DM) / ATR

DX = 100 × |+DI - -DI| / (+DI + -DI)
ADX = EMA(DX, 14)

Interpretation:
- ADX > 25 = Strong trend
- ADX < 20 = Weak/no trend
```

### 7. Bollinger Bands
```
Middle Band = SMA(20)
Upper Band = Middle + (2 × Standard Deviation)
Lower Band = Middle - (2 × Standard Deviation)
Band Width = ((Upper - Lower) / Middle) × 100
```

### 8. Stochastic Oscillator
```
%K = ((Current Close - Lowest Low) / (Highest High - Lowest Low)) × 100
%D = SMA(%K, 3)
Period = 14

Overbought: > 80
Oversold: < 20
```

### 9. OBV (On-Balance Volume)
```
If Close > Previous Close: OBV = Previous OBV + Volume
If Close < Previous Close: OBV = Previous OBV - Volume
If Close = Previous Close: OBV = Previous OBV
```

### 10. VWAP (Volume Weighted Average Price)
```
Typical Price = (High + Low + Close) / 3
VWAP = Cumulative(Typical Price × Volume) / Cumulative(Volume)
```

---

## Fundamental Metrics

### Valuation Ratios
| Metric | Formula | Good | Bad |
|--------|---------|------|-----|
| P/E Ratio | Price / EPS | < 20 | > 40 |
| PEG Ratio | P/E / Growth Rate | < 1 | > 2 |
| P/B Ratio | Price / Book Value | < 3 | > 10 |
| EV/EBITDA | Enterprise Value / EBITDA | < 15 | > 25 |

### Profitability Ratios
| Metric | Formula | Good | Bad |
|--------|---------|------|-----|
| Gross Margin | (Revenue - COGS) / Revenue | > 40% | < 20% |
| Operating Margin | Operating Income / Revenue | > 20% | < 10% |
| Net Margin | Net Income / Revenue | > 15% | < 5% |
| ROE | Net Income / Shareholder Equity | > 20% | < 10% |
| ROIC | NOPAT / Invested Capital | > 15% | < 8% |

### Financial Health
| Metric | Formula | Good | Bad |
|--------|---------|------|-----|
| Current Ratio | Current Assets / Current Liabilities | > 1.5 | < 1 |
| Quick Ratio | (Current Assets - Inventory) / Current Liabilities | > 1 | < 0.5 |
| Debt/Equity | Total Debt / Shareholder Equity | < 0.5 | > 1.5 |
| Interest Coverage | EBIT / Interest Expense | > 10 | < 3 |

### Growth
| Metric | Good | Bad |
|--------|------|-----|
| Revenue Growth | > 15% | < 0% |
| EPS Growth | > 15% | < 0% |

---

## Sector Benchmarks

```javascript
const SECTOR_BENCHMARKS = {
  Technology:     { peRatio: 28, grossMargin: 50, operatingMargin: 20, roe: 18 },
  Healthcare:     { peRatio: 22, grossMargin: 55, operatingMargin: 15, roe: 14 },
  Financial:      { peRatio: 12, grossMargin: 60, operatingMargin: 30, roe: 12 },
  ConsumerCycl:   { peRatio: 18, grossMargin: 35, operatingMargin: 10, roe: 15 },
  Communication:  { peRatio: 20, grossMargin: 50, operatingMargin: 20, roe: 12 },
  Industrials:    { peRatio: 18, grossMargin: 30, operatingMargin: 12, roe: 14 },
  Energy:         { peRatio: 10, grossMargin: 40, operatingMargin: 15, roe: 12 },
};
```

---

## Scoring System

### Fundamental Score (0-100)
**Weights:**
- Valuation: 25%
- Profitability: 30%
- Growth: 25%
- Financial Health: 20%

**Valuation Scoring:**
```javascript
// P/E Score
if (peRatio <= sectorAvg * 0.8) score = 85;      // Undervalued
else if (peRatio <= sectorAvg) score = 70;        // Fair
else if (peRatio <= sectorAvg * 1.5) score = 50;  // Slightly high
else score = 30;                                   // Overvalued

// PEG Score
if (pegRatio <= 1) score = 90;    // Attractive
else if (pegRatio <= 1.5) score = 75;
else if (pegRatio <= 2) score = 55;
else score = 35;
```

**Profitability Scoring:**
```javascript
// Gross Margin vs Sector
if (margin >= sectorAvg * 1.2) score = 90;  // Superior
else if (margin >= sectorAvg) score = 70;    // Good
else if (margin >= sectorAvg * 0.7) score = 50;
else score = 30;

// ROE Score
if (roe >= 25) score = 90;
else if (roe >= 15) score = 75;
else if (roe >= 10) score = 55;
else score = 35;
```

### Technical Score (0-100)
**Weights:**
- Trend: 35%
- Momentum: 30%
- Volume: 20%
- Volatility: 15%

**Trend Scoring:**
```javascript
let score = 50;  // Start neutral

// EMA Alignment
if (ema20 > ema50 && ema50 > ema200) score += 20;  // Golden alignment
if (ema20 < ema50 && ema50 < ema200) score -= 20;  // Death alignment

// Price vs EMAs
if (price > ema20) score += 10;
if (price > ema50) score += 8;
if (price > ema200) score += 7;

// ADX (Trend Strength)
if (adx > 25) score += 10;  // Strong trend
if (adx < 20) score -= 5;   // Weak trend
```

**Momentum Scoring:**
```javascript
let score = 50;

// RSI
if (rsi >= 50 && rsi <= 70) score += 15;      // Bullish
else if (rsi >= 30 && rsi < 50) score -= 10;  // Bearish
else if (rsi > 70) score += 5;                 // Overbought but strong
else if (rsi < 30) score -= 15;               // Oversold

// MACD
if (macd > signal) score += 12;   // Bullish
else score -= 12;                  // Bearish

if (histogram > 0) score += 5;
else if (histogram < 0) score -= 5;
```

### Combined Conviction Score
```javascript
const fundamentalWeight = 0.55;  // 55%
const technicalWeight = 0.45;    // 45%

convictionScore = (fundamentalScore * fundamentalWeight) +
                  (technicalScore * technicalWeight);
```

### Rating Thresholds
```javascript
if (score >= 80) return 'STRONG BUY';
if (score >= 65) return 'BUY';
if (score >= 45) return 'HOLD';
if (score >= 30) return 'SELL';
return 'STRONG SELL';
```

### Confidence Level
```javascript
const scoreDiff = Math.abs(fundamentalScore - technicalScore);
const signalAlignment = calculateSignalAlignment();  // 0-1

if (scoreDiff < 15 && signalAlignment > 0.6) return 'HIGH';
if (scoreDiff < 25 && signalAlignment > 0.4) return 'MEDIUM';
return 'LOW';
```

---

## Trading Levels Calculation

```javascript
const isBullish = convictionScore >= 50;
const atr = indicators.atr;

if (isBullish) {
  entry = currentPrice * 0.995;           // Slightly below current
  stopLoss = Math.min(
    bollingerLower,
    currentPrice - (2 * atr)
  );
  risk = entry - stopLoss;
  target1 = entry + (risk * 1.5);         // 1.5:1 R:R
  target2 = entry + (risk * 2.5);         // 2.5:1 R:R
  target3 = entry + (risk * 4.0);         // 4.0:1 R:R
} else {
  // Inverse for bearish/short positions
  entry = currentPrice * 1.005;
  stopLoss = Math.max(bollingerUpper, currentPrice + (2 * atr));
  risk = stopLoss - entry;
  target1 = entry - (risk * 1.5);
  target2 = entry - (risk * 2.5);
  target3 = entry - (risk * 4.0);
}
```

---

## Phoenix Analysis (Crashed Stocks)

**Trigger:** Stock down > 30% from 52-week high

### 5 Gates (Each 0-100)

#### Gate 1: Survival
- Current Ratio >= 1 → +25
- Interest Coverage >= 2 → +25
- Debt/Equity < 1.5 → +25
- Operating Margin > 0 → +25

#### Gate 2: Quality (Was it good before?)
- Gross Margin >= 40% → +30
- ROE >= 15% → +25
- ROIC >= 12% → +25
- Employees > 1000 → +20

#### Gate 3: Value Trap Check
- Revenue still growing → +35
- P/E between 5-15 → +25
- Positive Free Cash Flow → +25
- Price stabilizing (not freefall) → +15

#### Gate 4: Phoenix Signals
- RSI recovering from oversold (30-50) → +25
- MACD turning bullish → +25
- Price above EMA(20) → +25
- Volume accumulation → +25

#### Gate 5: Catalyst Potential
- Growth sector → +25
- Cost cutting potential → +25
- Strong market presence → +30
- Management aligned → +20

**Phoenix Rating:**
```javascript
const passedGates = gates.filter(g => g.score >= 50).length;

if (passedGates >= 4) riskLevel = 'MODERATE';
else if (passedGates >= 3) riskLevel = 'HIGH';
else riskLevel = 'EXTREME';

if (passedGates >= 4 && avgScore >= 60) {
  recommendation = 'PHOENIX CANDIDATE - 1-2% position';
} else if (passedGates >= 3) {
  recommendation = 'SPECULATIVE - 0.5-1% position';
} else {
  recommendation = 'AVOID';
}
```

---

## UI Design

### Color Scheme (Dark Mode)
```css
--bg-primary: #030712;    /* gray-950 */
--bg-card: #111827;       /* gray-900 */
--bg-inner: #1f2937;      /* gray-800 */
--border: #374151;        /* gray-700 */
--text-primary: #f9fafb;  /* gray-50 */
--text-secondary: #9ca3af; /* gray-400 */

/* Ratings */
--strong-buy: #22c55e;    /* green-500 */
--buy: #4ade80;           /* green-400 */
--hold: #eab308;          /* yellow-500 */
--sell: #f87171;          /* red-400 */
--strong-sell: #dc2626;   /* red-600 */
```

### Component Layout
```
┌─────────────────────────────────────────────────────────┐
│ Header: Stock Analysis Automation                        │
├─────────────────────────────────────────────────────────┤
│ [Search Bar] [AAPL] [MSFT] [NVDA] [Quick Select...]     │
├──────────────────────────┬──────────────────────────────┤
│ Price Card               │ Conviction Score Card        │
│ - Current Price          │ - FINAL CALL (BIG)           │
│ - Change %               │ - Score /100                 │
│ - Day Range              │ - Confidence                 │
│ - 52W Range              │ - Fund/Tech breakdown        │
│ - Volume/Market Cap      │ - Signals list               │
├──────────────────────────┴──────────────────────────────┤
│ Trading Levels                                           │
│ Target 3 ──────────────────────────────── $XXX  R:R 4.0 │
│ Target 2 ──────────────────────────────── $XXX  R:R 2.5 │
│ Target 1 ──────────────────────────────── $XXX  R:R 1.5 │
│ Entry    ──────────────────────────────── $XXX          │
│ Current  ──────────────────────────────── $XXX          │
│ Stop Loss ─────────────────────────────── $XXX          │
├─────────────────────────────────────────────────────────┤
│ Score Breakdowns (Progress Bars)                         │
│ [Fundamental: Valuation|Profitability|Growth|Health]    │
│ [Technical: Trend|Momentum|Volume|Volatility]           │
├─────────────────────────────────────────────────────────┤
│ Technical Indicators Grid                                │
│ [Trend: EMA20/50/200, ADX] [Momentum: RSI, MACD, Stoch] │
├─────────────────────────────────────────────────────────┤
│ Fundamentals Card                                        │
│ [Company Info] [Valuation] [Profitability] [Health]     │
└─────────────────────────────────────────────────────────┘
```

---

## API Endpoint

```typescript
// GET /api/analyze?ticker=AAPL
// Returns:
{
  ticker: string;
  timestamp: string;
  priceData: {
    currentPrice, previousClose, dayHigh, dayLow,
    high52Week, low52Week, volume, avgVolume, marketCap,
    history: OHLCV[]
  };
  fundamentalData: {
    profile: { name, sector, industry, employees },
    ratios: { peRatio, roe, margins, etc. }
  };
  indicators: {
    ema20, ema50, ema200, rsi, macd, atr, adx,
    bollingerBands, stochastic, trend, momentum, volatility
  };
  convictionScore: {
    overall, fundamental, technical, rating, confidence,
    signals, narrative
  };
  tradingLevels: {
    entry, stopLoss, target1, target2, target3
  };
  phoenixAnalysis?: {
    isCandidate, score, gates[], recommendation, riskLevel
  };
}
```

---

## Quick Start Commands

```bash
# Create new Next.js project
npx create-next-app@latest stock-analyzer --typescript --tailwind --eslint --app --src-dir

# Install dependencies
cd stock-analyzer
npm install recharts lucide-react clsx tailwind-merge

# Create folder structure
mkdir -p src/lib/{api,indicators,analyzers,types}
mkdir -p src/components

# Start development
npm run dev
```

---

## Notes

1. **Mock Data**: The current implementation uses mock data generators. Replace with real API calls to Polygon.io and FMP when ready.

2. **API Keys**: Store in `.env.local`:
   ```
   POLYGON_API_KEY=your_key
   FMP_API_KEY=your_key
   ```

3. **Rate Limiting**: Add caching (Redis/memory) to avoid API rate limits.

4. **Real-time**: Consider WebSocket for live price updates.

---

*Document created: December 2024*
