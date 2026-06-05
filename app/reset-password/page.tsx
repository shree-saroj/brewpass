'use client'
import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

export const dynamic = 'force-dynamic'

// ─── Inner form (needs useSearchParams so must be inside Suspense) ───────────
function ResetForm() {
  const params = useSearchParams()
  const router = useRouter()
  const token = params.get('token')

  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Password reset successful! Redirecting to login…')
        setTimeout(() => router.push('/login'), 2000)
      } else {
        setIsError(true)
        setMessage(data.error || 'Reset failed. The link may have expired.')
      }
    } catch {
      setIsError(true)
      setMessage('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div style={styles.card}>
        <h2 style={styles.title}>Invalid Link</h2>
        <p style={{ ...styles.message, background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.25)', color: '#f87171' }}>
          This password reset link is invalid or missing a token.
        </p>
        <a href="/forgot-password" style={styles.link}>Request a new reset link →</a>
      </div>
    )
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Reset Password</h2>
      <p style={{ color: 'rgba(245,237,224,0.45)', textAlign: 'center', marginBottom: '1.5rem', fontSize: 14 }}>
        Enter your new password below
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="New password (min 6 chars)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          minLength={6}
          style={styles.input}
        />
        <button disabled={loading} style={{ ...styles.button, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
          {loading ? 'Updating…' : 'Reset Password'}
        </button>
      </form>

      {message && (
        <p style={{
          ...styles.message,
          background: isError ? 'rgba(220,38,38,0.12)' : 'rgba(34,197,94,0.12)',
          border: `1px solid ${isError ? 'rgba(220,38,38,0.25)' : 'rgba(34,197,94,0.25)'}`,
          color: isError ? '#f87171' : '#4ade80',
        }}>
          {message}
        </p>
      )}

      <a href="/login" style={styles.link}>Back to login</a>
    </div>
  )
}

// ─── Skeleton shown while JS loads ──────────────────────────────────────────
function ResetSkeleton() {
  return (
    <div style={styles.card}>
      <div style={{ width: 160, height: 28, background: 'rgba(255,255,255,0.06)', borderRadius: 8, margin: '0 auto 1.5rem' }} />
      <div style={{ width: '100%', height: 44, background: 'rgba(255,255,255,0.04)', borderRadius: 8, marginBottom: '1rem' }} />
      <div style={{ width: '100%', height: 44, background: 'rgba(232,162,75,0.15)', borderRadius: 8 }} />
    </div>
  )
}

// ─── Page export ─────────────────────────────────────────────────────────────
export default function ResetPasswordPage() {
  return (
    <div style={styles.container}>
      <Suspense fallback={<ResetSkeleton />}>
        <ResetForm />
      </Suspense>
    </div>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  container: {
    minHeight: '100vh',
    background: '#0e0a06',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  } as React.CSSProperties,

  card: {
    width: '100%',
    maxWidth: 400,
    background: '#1a1208',
    border: '1px solid rgba(232,162,75,0.15)',
    borderRadius: 16,
    padding: '2rem',
  } as React.CSSProperties,

  title: {
    fontFamily: 'Georgia, serif',
    fontSize: 28,
    fontWeight: 700,
    color: '#e8a24b',
    marginBottom: 8,
    textAlign: 'center',
  } as React.CSSProperties,

  input: {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    padding: '11px 14px',
    color: '#f5ede0',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '1rem',
  } as React.CSSProperties,

  button: {
    width: '100%',
    background: '#e8a24b',
    color: '#0e0a06',
    border: 'none',
    borderRadius: 8,
    padding: '12px',
    fontSize: 15,
    fontWeight: 600,
  } as React.CSSProperties,

  message: {
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    textAlign: 'center',
    marginTop: '1rem',
  } as React.CSSProperties,

  link: {
    display: 'block',
    textAlign: 'center',
    marginTop: '1.5rem',
    color: '#e8a24b',
    textDecoration: 'none',
    fontSize: 14,
  } as React.CSSProperties,
}