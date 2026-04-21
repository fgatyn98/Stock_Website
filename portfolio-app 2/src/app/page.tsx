'use client'
import { useEffect, useState, useCallback } from 'react'
import { HOLDINGS, AUTO_BUY_MONTHLY, COLORS } from '@/lib/holdings'
import OverviewTab from '@/components/OverviewTab'
import MonthlyTab from '@/components/MonthlyTab'
import HoldingsTab from '@/components/HoldingsTab'

export type PriceData = Record<string, { price: number; changePercent: number; name: string }>

const TABS = ['개요', '월별 추이', '보유 종목'] as const
type Tab = typeof TABS[number]

export default function HomePage() {
  const [tab, setTab] = useState<Tab>('개요')
  const [prices, setPrices] = useState<PriceData>({})
  const [updatedAt, setUpdatedAt] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchPrices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/prices')
      const data = await res.json()
      if (data.prices) {
        setPrices(data.prices)
        const d = new Date(data.updatedAt)
        setUpdatedAt(d.toLocaleString('ko-KR'))
      } else {
        setError('가격 불러오기 실패')
      }
    } catch {
      setError('네트워크 오류')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchPrices()
    const interval = setInterval(fetchPrices, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchPrices])

  const totalCost = HOLDINGS.reduce((s, h) => s + h.shares * h.avgCost, 0)
  const totalValue = HOLDINGS.reduce((s, h) => {
    const p = prices[h.ticker]?.price
    return s + (p ? h.shares * p : h.shares * h.avgCost)
  }, 0)
  const totalGain = totalValue - totalCost
  const totalReturn = (totalGain / totalCost) * 100
  const autoBuyTotal = Object.values(AUTO_BUY_MONTHLY).reduce((s, v) => s + v, 0)

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 500 }}>포트폴리오 트래커</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>
            {loading ? '가격 불러오는 중...' : error ? error : `업데이트: ${updatedAt}`}
          </p>
        </div>
        <button
          onClick={fetchPrices}
          disabled={loading}
          style={{ padding: '8px 16px', border: '0.5px solid var(--border)', borderRadius: 8, background: 'none', color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}
        >
          {loading ? '...' : '새로고침'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: '1.5rem' }}>
        {[
          { label: '총 평가금액', value: `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          { label: '총 투자원금', value: `$${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          {
            label: '평가손익',
            value: `${totalGain >= 0 ? '+' : ''}$${totalGain.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            color: totalGain >= 0 ? 'var(--pos)' : 'var(--neg)'
          },
          {
            label: '수익률',
            value: `${totalReturn >= 0 ? '+' : ''}${totalReturn.toFixed(2)}%`,
            color: totalReturn >= 0 ? 'var(--pos)' : 'var(--neg)'
          },
          { label: '자동매수 누적', value: `$${autoBuyTotal.toFixed(2)}` },
        ].map(card => (
          <div key={card.label} style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', padding: '1rem' }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>{card.label}</div>
            <div style={{ fontSize: 20, fontWeight: 500, color: card.color ?? 'var(--text)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem', borderBottom: '0.5px solid var(--border)' }}>
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 14, color: tab === t ? 'var(--text)' : 'var(--text2)',
              borderBottom: tab === t ? '2px solid var(--text)' : '2px solid transparent',
              fontWeight: tab === t ? 500 : 400, marginBottom: -1,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === '개요' && <OverviewTab prices={prices} />}
      {tab === '월별 추이' && <MonthlyTab prices={prices} />}
      {tab === '보유 종목' && <HoldingsTab prices={prices} />}
    </div>
  )
}
