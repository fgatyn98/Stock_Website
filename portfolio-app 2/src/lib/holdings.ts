export interface Holding {
  ticker: string
  shares: number
  avgCost: number
}

export const HOLDINGS: Holding[] = [
  { ticker: 'SCHD',  shares: 145.61586,  avgCost: 27.98 },
  { ticker: 'JEPQ',  shares: 42.20,      avgCost: 57.52 },
  { ticker: 'GOOG',  shares: 0.620901,   avgCost: 315.72 },
  { ticker: 'QLD',   shares: 34.260419,  avgCost: 67.81 },
  { ticker: 'TSM',   shares: 2.624412,   avgCost: 227.35 },
  { ticker: 'QQQM',  shares: 0.011275,   avgCost: 266.08 },
  { ticker: 'SPYM',  shares: 0.023996,   avgCost: 83.35 },
  { ticker: 'SMH',   shares: 0.004322,   avgCost: 462.75 },
]

export const AUTO_BUY_MONTHLY: Record<string, number> = {
  '2월': 406.80,
  '3월': 479.80,
  '4월': 618.60,
}

export const COLORS = [
  '#378ADD', '#1D9E75', '#BA7517', '#D4537E',
  '#534AB7', '#639922', '#D85A30', '#888780',
]
