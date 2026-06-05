'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()
      setMessage(data.message || 'Check your email for reset link')
    } catch {
      setMessage('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const container: React.CSSProperties = {
    minHeight: '100vh',
    background: '#0e0a06',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  }

  const card: React.CSSProperties = {
    width: '100%',
    maxWidth: 400,
    background: '#1a1208',
    border: '1px solid rgba(232,162,75,0.15)',
    borderRadius: 16,
    padding: '2rem',
  }

  const title: React.CSSProperties = {
    fontFamily: 'Georgia, serif',
    fontSize: 28,
    fontWeight: 700,
    color: '#e8a24b',
    marginBottom: 8,
    textAlign: 'center',
  }

  const subtitle: React.CSSProperties = {
    color: 'rgba(245,237,224,0.45)',
    textAlign: 'center',
    marginBottom: '2rem',
    fontSize: 14,
  }

  const input: React.CSSProperties = {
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
  }

  const button: React.CSSProperties = {
    width: '100%',
    background: '#e8a24b',
    color: '#0e0a06',
    border: 'none',
    borderRadius: 8,
    padding: '12px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  }

  const messageStyle: React.CSSProperties = {
    background: 'rgba(34,197,94,0.12)',
    border: '1px solid rgba(34,197,94,0.25)',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    color: '#4ade80',
    textAlign: 'center',
    marginTop: '1rem',
  }

  const link: React.CSSProperties = {
    display: 'block',
    textAlign: 'center',
    marginTop: '1.5rem',
    color: '#e8a24b',
    textDecoration: 'none',
    fontSize: 14,
  }

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={title}>Forgot Password</h2>
        <p style={subtitle}>Enter your email to reset password</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={input}
          />

          <button disabled={loading} style={button}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        {message && <p style={messageStyle}>{message}</p>}

        <Link href="/login" style={link}>
          Back to login
        </Link>
      </div>
    </div>
  )
}
