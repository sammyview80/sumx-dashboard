import { useState } from 'react'
import type { LogEntry } from '../types/dashboard'

const LOG_LEVELS = ['', 'INFO', 'ERROR', 'WARNING', 'SUCCESS'] as const

interface LogsViewProps {
  logs: LogEntry[]
  levelFilter: string
  onLevelFilterChange: (level: string) => void
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString()
  } catch {
    return '—'
  }
}

function getTerminalSnapshot(log: LogEntry): string[] | null {
  const p = log.payload
  if (!p || typeof p !== 'object') return null
  const snap = (p as { terminal_snapshot?: unknown }).terminal_snapshot
  return Array.isArray(snap) ? snap.map(String) : null
}

function LogRow({ log }: { log: LogEntry }) {
  const [open, setOpen] = useState(false)
  const traceback = log.traceback ?? null
  const terminalSnap = getTerminalSnapshot(log)
  const hasDetails = Boolean(traceback || terminalSnap?.length)

  return (
    <div
      style={{
        padding: '8px 0',
        borderBottom: '1px solid var(--line)',
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background:
            log.level === 'ERROR'
              ? 'var(--red)'
              : log.level === 'WARNING'
                ? 'var(--amber)'
                : log.level === 'SUCCESS'
                  ? 'var(--emerald)'
                  : 'var(--indigo)',
          flexShrink: 0,
          marginTop: 5,
        }}
      />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="mono" style={{ color: 'var(--text-2)', fontSize: '0.75rem' }}>
            {formatTime(log.created_at)} [{log.level}]
          </span>
          {log.job_id && (
            <span className="mono" style={{ color: 'var(--text-2)', fontSize: '0.7rem' }}>
              {log.job_id.slice(0, 8)}…
            </span>
          )}
          {hasDetails && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              style={{
                padding: '2px 8px',
                fontSize: '0.7rem',
                background: 'var(--bg-3)',
                border: '1px solid var(--line)',
                borderRadius: 4,
                color: 'var(--text-2)',
                cursor: 'pointer',
              }}
            >
              {open ? 'Hide' : 'Trace / Terminal'}
            </button>
          )}
        </div>
        <div style={{ color: 'var(--text-1)', wordBreak: 'break-word', marginTop: 2 }}>
          {log.message}
        </div>
        {open && (traceback || terminalSnap?.length) && (
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {traceback && (
              <details open>
                <summary style={{ fontSize: '0.75rem', color: 'var(--text-2)', cursor: 'pointer' }}>
                  Traceback
                </summary>
                <pre
                  style={{
                    margin: '6px 0 0',
                    padding: 10,
                    background: 'var(--bg-0)',
                    border: '1px solid var(--line)',
                    borderRadius: 6,
                    fontSize: '0.7rem',
                    overflow: 'auto',
                    maxHeight: 200,
                    color: 'var(--red)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {traceback}
                </pre>
              </details>
            )}
            {terminalSnap && terminalSnap.length > 0 && (
              <details open>
                <summary style={{ fontSize: '0.75rem', color: 'var(--text-2)', cursor: 'pointer' }}>
                  Terminal snapshot
                </summary>
                <pre
                  style={{
                    margin: '6px 0 0',
                    padding: 10,
                    background: 'var(--bg-0)',
                    border: '1px solid var(--line)',
                    borderRadius: 6,
                    fontSize: '0.7rem',
                    overflow: 'auto',
                    maxHeight: 200,
                    color: 'var(--text-2)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {terminalSnap.join('\n')}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function LogsView({ logs, levelFilter, onLevelFilterChange }: LogsViewProps) {
  return (
    <div className="kpi-card" style={{ padding: 'var(--space-2)', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)' }}>Logs</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-2)', marginRight: 8 }}>Level:</span>
        {LOG_LEVELS.map((level) => {
          const label = level || 'All'
          const active = levelFilter === level
          return (
            <button
              key={label}
              type="button"
              onClick={() => onLevelFilterChange(level)}
              style={{
                padding: '4px 10px',
                fontSize: '0.75rem',
                background: active ? 'var(--indigo)' : 'var(--bg-3)',
                border: `1px solid ${active ? 'var(--indigo)' : 'var(--line)'}`,
                borderRadius: 6,
                color: active ? 'var(--bg-0)' : 'var(--text-2)',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 200,
          fontSize: '0.8rem',
        }}
      >
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-2)' }}>No log entries</p>
        ) : (
          logs.map((log) => <LogRow key={log.id} log={log} />)
        )}
      </div>
    </div>
  )
}
