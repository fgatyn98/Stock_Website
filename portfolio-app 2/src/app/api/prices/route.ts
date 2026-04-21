import { NextResponse } from 'next/server'
import yahooFinance from 'yahoo-finance2'

const TICKERS = ['SCHD', 'JEPQ', 'GOOG', 'QLD', 'TSM', 'QQQM', 'SPYM', 'SMH']

export async function GET() {
  try {
    const results = await Promise.allSettled(
      TICKERS.map(ticker =>
        yahooFinance.quote(ticker, { fields: ['regularMarketPrice', 'regularMarketChangePercent', 'shortName'] })
      )
    )

    const prices: Record<string, { price: number; changePercent: number; name: string }> = {}

    results.forEach((result, i) => {
      if (result.status === 'fulfilled' && result.value.regularMarketPrice) {
        prices[TICKERS[i]] = {
          price: result.value.regularMarketPrice,
          changePercent: result.value.regularMarketChangePercent ?? 0,
          name: result.value.shortName ?? TICKERS[i],
        }
      }
    })

    return NextResponse.json({ prices, updatedAt: new Date().toISOString() })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch prices' }, { status: 500 })
  }
}
