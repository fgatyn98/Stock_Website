'use client'
import { useEffect, useRef } from 'react'
import { Chart, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'
import { HOLDINGS, COLORS } from '@/lib/holdings'
import type { PriceData } from '@/app/page'

Chart.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

export default function OverviewTab({ prices }: { prices: PriceData }) {
  const pieRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLCanvasElement>(null)
  const pieChartRef = useRef<Chart | null>(null)
  const barChartRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!pieRef.current || !barRef.current) return

    const data = HOLDINGS.map(h => {
      const price = prices[h.ticker]?.price
      return { ticker: h.ticker, value: price ? h.shares * price : h.shares * h.avgCost, cost: h.shares * h.avgCost }
    })
    const total = data.reduce((s, d) => s + d.value, 0)

    if (pieChartRef.current) pieChartRef.current.destroy()
    pieChartRef.current = new Chart(pieRef.current, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.ticker),
        datasets: [{ data: data.map(d => d.value), backgroundColor: COLORS, borderWidth: 2, borderColor: 'transparent' }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `${ctx.label}: $${(ctx.raw as number).toFixed(2)} (${((ctx.raw as number) / total * 100).toFixed(1)}%)` } },
        },
      },
    })

    if (barChartRef.current) barChartRef.current.destroy()
    barChartRef.current = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: data.map(d => d.ticker),
        datasets: [
          { label: '평가금액', data: data.map(d => +d.value.toFixed(2)), backgroundColor: '#378ADD' },
          { label: '투자원금', data: data.map(d => +d.cost.toFixed(2)), backgroundColor: '#B4B2A9' },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { autoSkip: false } }, y: { ticks: { callback: v => '$' + v } } },
      },
    })

    return () => {
      pieChartRef.current?.destroy()
      barChartRef.current?.destroy()
    }
  }, [prices])

  const data = HOLDINGS.map((h, i) => ({
    ticker: h.ticker, value: prices[h.ticker]?.price ? h.shares * prices[h.ticker].price : h.shares * h.avgCost, color: COLORS[i]
  }))
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div>
      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>종목별 비중</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12, fontSize: 12, color: 'var(--text2)' }}>
        {data.map(d => (
          <span key={d.ticker} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
            {d.ticker} {(d.value / total * 100).toFixed(1)}%
          </span>
        ))}
      </div>
      <div style={{ position: 'relative', width: '100%', height: 260, marginBottom: '2rem' }}>
        <canvas ref={pieRef} role="img" aria-label="종목별 포트폴리오 비중 파이차트" />
      </div>

      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>투자원금 vs 평가금액</p>
      <div style={{ display: 'flex', gap: 16, marginBottom: 10, fontSize: 12, color: 'var(--text2)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#378ADD' }} />평가금액</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#B4B2A9' }} />투자원금</span>
      </div>
      <div style={{ position: 'relative', width: '100%', height: 220 }}>
        <canvas ref={barRef} role="img" aria-label="종목별 투자원금 대비 평가금액" />
      </div>
    </div>
  )
}
