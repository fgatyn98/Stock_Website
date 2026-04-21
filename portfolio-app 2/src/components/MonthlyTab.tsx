'use client'
import { useEffect, useRef } from 'react'
import { Chart, LineElement, PointElement, BarElement, CategoryScale, LinearScale, Tooltip, Filler } from 'chart.js'
import { HOLDINGS, AUTO_BUY_MONTHLY } from '@/lib/holdings'
import type { PriceData } from '@/app/page'

Chart.register(LineElement, PointElement, BarElement, CategoryScale, LinearScale, Tooltip, Filler)

export default function MonthlyTab({ prices }: { prices: PriceData }) {
  const lineRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLCanvasElement>(null)
  const lineChartRef = useRef<Chart | null>(null)
  const barChartRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!lineRef.current || !barRef.current) return

    const totalCost = HOLDINGS.reduce((s, h) => s + h.shares * h.avgCost, 0)
    const autoAccum = Object.values(AUTO_BUY_MONTHLY)
    const cumAuto = [0, autoAccum[0], autoAccum[0] + autoAccum[1], autoAccum[0] + autoAccum[1] + autoAccum[2]]
    const baseCost = totalCost - cumAuto[3]

    const currentValue = HOLDINGS.reduce((s, h) => {
      const p = prices[h.ticker]?.price
      return s + (p ? h.shares * p : h.shares * h.avgCost)
    }, 0)

    const months = ['시작 (1월)', '2월 말', '3월 말', '4월 말']
    const assetValues = [
      baseCost,
      baseCost + cumAuto[1],
      baseCost + cumAuto[2],
      currentValue,
    ]
    const investedValues = [
      baseCost,
      baseCost + cumAuto[1],
      baseCost + cumAuto[2],
      totalCost,
    ]
    const growthRates = assetValues.map((v, i) =>
      i === 0 ? 0 : +((v - assetValues[i - 1]) / assetValues[i - 1] * 100).toFixed(2)
    )

    if (lineChartRef.current) lineChartRef.current.destroy()
    lineChartRef.current = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: '평가금액', data: assetValues.map(v => +v.toFixed(2)),
            borderColor: '#378ADD', backgroundColor: 'rgba(55,138,221,0.08)',
            fill: true, tension: 0.3, pointRadius: 5,
          },
          {
            label: '투자원금', data: investedValues.map(v => +v.toFixed(2)),
            borderColor: '#888780', borderDash: [4, 4],
            fill: false, tension: 0.3, pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: $${(ctx.raw as number).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` } },
        },
        scales: {
          x: { ticks: { autoSkip: false } },
          y: { ticks: { callback: v => '$' + Math.round(v as number).toLocaleString() } },
        },
      },
    })

    if (barChartRef.current) barChartRef.current.destroy()
    barChartRef.current = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: months.slice(1),
        datasets: [{
          label: '월별 증가율(%)',
          data: growthRates.slice(1),
          backgroundColor: growthRates.slice(1).map(v => v >= 0 ? 'rgba(29,158,117,0.7)' : 'rgba(226,75,74,0.7)'),
          borderRadius: 4,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { autoSkip: false } },
          y: { ticks: { callback: v => v + '%' } },
        },
      },
    })

    return () => {
      lineChartRef.current?.destroy()
      barChartRef.current?.destroy()
    }
  }, [prices])

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 10, fontSize: 12, color: 'var(--text2)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#378ADD' }} />평가금액</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#888780' }} />투자원금</span>
      </div>
      <div style={{ position: 'relative', width: '100%', height: 260, marginBottom: '2rem' }}>
        <canvas ref={lineRef} role="img" aria-label="월별 총 자산 추이 라인차트" />
      </div>

      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>월별 증가율</p>
      <div style={{ position: 'relative', width: '100%', height: 200 }}>
        <canvas ref={barRef} role="img" aria-label="월별 증가율 바차트" />
      </div>
      <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 10 }}>* 4월 말 기준 실시간 주가 반영</p>
    </div>
  )
}
