import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestToken, verifyToken } from '../api/endpoints/auth'

const RECIPIENT_LABEL = 'sammyview80@gmail.com' // matches backend DASHBOARD_RECIPIENT_EMAIL; API returns masked in message

export function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'request' | 'verify'>('request')
  const [message, setMessage] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRequestCode = async () => {
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const res = await requestToken()
      if (res.success) {
        setMessage(res.message || `A 6-digit code has been sent to ${RECIPIENT_LABEL}.`)
        setStep('verify')
      } else {
        setError(res.message || 'Failed to send code.')
      }
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as Error).message) : 'Request failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const trimmed = code.trim()
    if (trimmed.length !== 6 || !/^\d{6}$/.test(trimmed)) {
      setError('Please enter a valid 6-digit code.')
      return
    }
    setLoading(true)
    try {
      const res = await verifyToken(trimmed)
      if (res.success && res.redirect) {
        if (res.redirect.startsWith('http')) {
          window.location.href = res.redirect
        } else {
          navigate(res.redirect || '/', { replace: true })
        }
      } else if (res.success) {
        navigate('/', { replace: true })
      } else {
        setError(res.message || 'Verification failed.')
      }
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string }; status?: number } }
      const msg =
        ax?.response?.data?.message ||
        (err && typeof err === 'object' && 'message' in err ? String((err as Error).message) : 'Verification failed')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-0)',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          background: 'var(--bg-2)',
          border: '1px solid var(--line)',
          borderRadius: 12,
          padding: 32,
        }}
      >
        <h1 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: 'var(--text-0)' }}>
          SUMX CORE
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '0.875rem', color: 'var(--text-2)' }}>
          Sign in with a one-time code sent to your email.
        </p>

        {step === 'request' && (
          <>
            <p style={{ margin: '0 0 16px', fontSize: '0.875rem', color: 'var(--text-2)' }}>
              A 6-digit code will be sent to <strong style={{ color: 'var(--text-1)' }}>{RECIPIENT_LABEL}</strong>.
            </p>
            <button
              type="button"
              onClick={handleRequestCode}
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: 'var(--indigo)',
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Sending…' : 'Send code to email'}
            </button>
          </>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerify}>
            {message && (
              <p style={{ margin: '0 0 16px', fontSize: '0.875rem', color: 'var(--emerald)' }}>
                {message}
              </p>
            )}
            <label htmlFor="code" style={{ display: 'block', marginBottom: 8, fontSize: '0.875rem', color: 'var(--text-2)' }}>
              Enter 6-digit code
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              style={{
                width: '100%',
                padding: '12px 16px',
                marginBottom: 16,
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: 'var(--bg-3)',
                color: 'var(--text-0)',
                fontSize: '1.25rem',
                letterSpacing: 8,
                textAlign: 'center',
              }}
            />
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: 'var(--indigo)',
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: loading || code.length !== 6 ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Verifying…' : 'Verify and sign in'}
            </button>
            <button
              type="button"
              onClick={() => { setStep('request'); setCode(''); setMessage(''); setError(''); }}
              style={{
                width: '100%',
                marginTop: 12,
                padding: '10px 16px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: 'transparent',
                color: 'var(--text-2)',
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Use a different email / send again
            </button>
          </form>
        )}

        {error && (
          <p style={{ margin: '16px 0 0', fontSize: '0.875rem', color: 'var(--red)' }}>
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
