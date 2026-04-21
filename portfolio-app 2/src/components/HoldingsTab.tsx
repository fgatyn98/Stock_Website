'use client'
import { HOLDINGS } from '@/lib/holdings'
import type { PriceData } from '@/app/page'

export default function HoldingsTab({ prices }: { prices: PriceData }) {
  const fmt = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const pct = (n: number) => (n >= 0 ? '+' : '') + n.toFixed(2) + '%'

  const rows = HOLDINGS.map(h => {
    const cost = h.shares * h.avgCost
    const price = prices[h.ticker]?.price ?? null
    const change = prices[h.ticker]?.changePercent ?? null
    const value = price ? h.shares * price : null
    const gain = value ? value - cost : null
    const ret = gain ? (gain / cost) * 100 : null
    return { ...h, cost, price, value, gain, ret, change }
  })

  const totalCost = rows.reduce((s, r) => s + r.cost, 0)
  const totalValue = rows.reduce((s, r) => s + (r.value ?? r.cost), 0)
  const totalGain = totalValue - totalCost

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr>
            {['종목', '수량', '평균단가', '투자원금', '현재가', '일간 변동', '평가금액', '평가손익', '수익률'].map(h => (
              <th key={h} style={{ textAlign: h === '종목' ? 'left' : 'right', padding: '8px 10px', fontWeight: 500, color: 'var(--text2)', borderBottom: '0.5px solid var(--border)', fontSize: 12, whiteSpace: 'nowrap' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.ticker} style={{ borderBottom: '0.5px solid var(--border)' }}>
              <td style={{ padding: '10px 10px', fontWeight: 500 }}>{r.ticker}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right', color: 'var(--text2)' }}>{r.shares.toFixed(4)}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right' }}>{fmt(r.avgCost)}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right' }}>{fmt(r.cost)}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right' }}>{r.price ? fmt(r.price) : '—'}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right', color: r.change !== null ? (r.change >= 0 ? 'var(--pos)' : 'var(--neg)') : 'var(--text2)' }}>
                {r.change !== null ? pct(r.change) : '—'}
              </td>
              <td style={{ padding: '10px 10px', textAlign: 'right' }}>{r.value ? fmt(r.value) : fmt(r.cost)}</td>
              <td style={{ padding: '10px 10px', textAlign: 'right', color: r.gain !== null ? (r.gain >= 0 ? 'var(--pos)' : 'var(--neg)') : 'var(--text2)' }}>
                {r.gain !== null ? (r.gain >= 0 ? '+' : '') + fmt(r.gain) : '—'}
              </td>
              <td style={{ padding: '10px 10px', textAlign: 'right', color: r.ret !== null ? (r.ret >= 0 ? 'var(--pos)' : 'var(--neg)') : 'var(--text2)' }}>
                {r.ret !== null ? pct(r.ret) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} style={{ padding: '10px 10px', fontWeight: 500 }}>합계</td>
            <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 500 }}>{fmt(totalCost)}</td>
            <td colSpan={3} style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 500 }}>{fmt(totalValue)}</td>
            <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 500, color: totalGain >= 0 ? 'var(--pos)' : 'var(--neg)' }}>
              {totalGain >= 0 ? '+' : ''}{fmt(totalGain)}
            </td>
            <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 500, color: totalGain >= 0 ? 'var(--pos)' : 'var(--neg)' }}>
              {pct((totalGain / totalCost) * 100)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
