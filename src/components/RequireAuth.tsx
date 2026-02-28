import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMe } from '../api/endpoints/auth'

interface RequireAuthProps {
  children: React.ReactNode
}

export function RequireAuth({ children }: RequireAuthProps) {
  const navigate = useNavigate()
  const [status, setStatus] = useState<'checking' | 'ok' | 'unauthorized'>('checking')

  useEffect(() => {
    let cancelled = false
    getMe()
      .then(() => {
        if (!cancelled) setStatus('ok')
      })
      .catch((err) => {
        if (cancelled) return
        if (err?.response?.status === 401) {
          const loginUrl = err?.response?.data?.login_url
          if (loginUrl && typeof window !== 'undefined') {
            const origin = window.location.origin
            if (loginUrl.startsWith(origin)) {
              navigate('/login', { replace: true })
            } else {
              window.location.href = loginUrl
            }
          } else {
            navigate('/login', { replace: true })
          }
        }
        setStatus('unauthorized')
      })
    return () => { cancelled = true }
  }, [navigate])

  if (status === 'checking') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-0)' }}>
        <span style={{ color: 'var(--text-2)' }}>Checking authentication…</span>
      </div>
    )
  }

  if (status === 'unauthorized') {
    return null
  }

  return <>{children}</>
}
