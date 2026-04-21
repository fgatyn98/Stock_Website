'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw }),
    })
    if (res.ok) {
      router.push('/')
    } else {
      const data = await res.json()
      setError(data.error)
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ width: 320, padding: '2.5rem', border: '0.5px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg2)' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>포트폴리오 트래커</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 24 }}>비밀번호를 입력하세요</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            placeholder="비밀번호"
            autoFocus
            style={{
              width: '100%', padding: '10px 12px', border: '0.5px solid var(--border)',
              borderRadius: 8, background: 'var(--bg)', color: 'var(--text)',
              fontSize: 15, marginBottom: 12, outline: 'none',
            }}
          />
          {error && <p style={{ color: 'var(--neg)', fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '10px', border: '0.5px solid var(--border)',
              borderRadius: 8, background: 'var(--blue)', color: '#fff',
              fontSize: 15, cursor: 'pointer', fontWeight: 500,
            }}
          >
            {loading ? '확인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}
