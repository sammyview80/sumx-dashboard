import { useState } from 'react'
import type { LogEntry, QueueStats } from '../types/dashboard'

interface QueuesViewProps {
  queues: QueueStats[]
  queueActivity?: LogEntry[]
  logs?: LogEntry[]
  onPeekMessages?: (queueName: string) => void
  peekedMessages?: { queueName: string; messages: unknown[] } | null
  isPeeking?: boolean
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch {
    return '—'
  }
}

function getQueueNameFromMessage(message: string): string | null {
  const m = message.match(/to\s+(\S+)/)
  return m ? m[1] : null
}

function isQueuePushLog(log: LogEntry): boolean {
  return (
    (log.message.includes('Queued ') && log.message.includes(' messages to ')) ||
    log.message.includes('Queueing failed')
  )
}

function describePayload(log: LogEntry): string {
  const p = log.payload
  if (!p || typeof p !== 'object') return ''
  if (Array.isArray(p)) {
    const first = p[0]
    if (first && typeof first === 'object' && first !== null) {
      const keys = Object.keys(first as object)
      if (keys.includes('page_index') && keys.includes('job_id')) return 'page chunks'
      if (keys.includes('text')) return 'extract chunks'
    }
    return `${p.length} message(s)`
  }
  if ('length' in (p as object)) return `${(p as { length: number }).length} message(s)`
  return 'payload'
}

const statLabel: Record<string, string> = {
  active: 'In queue',
  dead: 'Dead letter',
  scheduled: 'Scheduled (retry)',
  total: 'Total',
}

export function QueuesView({
  queues,
  queueActivity,
  logs = [],
  onPeekMessages,
  peekedMessages,
  isPeeking,
}: QueuesViewProps) {
  const queueActivityLogs = queueActivity ?? logs.filter(isQueuePushLog).slice(0, 50)
  const [expandedQueue, setExpandedQueue] = useState<string | null>(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', flex: 1, minHeight: 0 }}>
      <div className="kpi-card" style={{ padding: 'var(--space-2)' }}>
        <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', margin: '0 0 12px' }}>
          Queue information
        </p>
        {queues.length === 0 ? (
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>No queues</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-2)' }}>
            {queues.map((q) => {
              const active = q.active_message_count ?? 0
              const dead = q.dead_letter_message_count ?? 0
              const scheduled = q.scheduled_message_count ?? 0
              const total = q.total_message_count ?? active
              const isExpanded = expandedQueue === q.name
              const peeked = peekedMessages?.queueName === q.name ? peekedMessages.messages : null

              return (
                <li
                  key={q.name}
                  style={{
                    padding: 'var(--space-2)',
                    background: 'var(--bg-3)',
                    borderRadius: 8,
                    border: '1px solid var(--line)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <span className="mono" style={{ fontWeight: 600, color: 'var(--text-0)', fontSize: '0.9rem' }}>
                      {q.name}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: '0.7rem',
                        background:
                          q.health === 'Healthy'
                            ? 'rgba(16, 185, 129, 0.2)'
                            : q.health === 'Backlogged'
                              ? 'rgba(239, 68, 68, 0.2)'
                              : 'rgba(245, 158, 11, 0.2)',
                        color:
                          q.health === 'Healthy'
                            ? 'var(--emerald)'
                            : q.health === 'Backlogged'
                              ? 'var(--red)'
                              : 'var(--amber)',
                      }}
                    >
                      {q.health ?? '—'}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                      gap: 'var(--space-1)',
                      marginTop: 10,
                      fontSize: '0.8rem',
                    }}
                  >
                    <div>
                      <span style={{ color: 'var(--text-2)' }}>{statLabel.active}: </span>
                      <span className="mono" style={{ color: 'var(--text-1)' }}>{active}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-2)' }}>{statLabel.dead}: </span>
                      <span className="mono" style={{ color: dead ? 'var(--red)' : 'var(--text-1)' }}>{dead}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-2)' }}>{statLabel.scheduled}: </span>
                      <span className="mono" style={{ color: scheduled ? 'var(--amber)' : 'var(--text-1)' }}>{scheduled}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-2)' }}>{statLabel.total}: </span>
                      <span className="mono" style={{ color: 'var(--text-1)' }}>{total}</span>
                    </div>
                  </div>
                  {onPeekMessages && (
                    <div style={{ marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedQueue(isExpanded ? null : q.name)
                          if (!isExpanded) onPeekMessages(q.name)
                        }}
                        disabled={isPeeking}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          background: 'var(--bg-2)',
                          border: '1px solid var(--line)',
                          borderRadius: 6,
                          color: 'var(--text-1)',
                          cursor: isPeeking ? 'wait' : 'pointer',
                        }}
                      >
                        {isPeeking && expandedQueue === q.name
                          ? 'Fetching…'
                          : isExpanded && peeked !== undefined
                            ? 'Hide messages'
                            : 'View / Fetch messages'}
                      </button>
                      {isExpanded && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: 10,
                            background: 'var(--bg-0)',
                            border: '1px solid var(--line)',
                            borderRadius: 6,
                            maxHeight: 280,
                            overflowY: 'auto',
                            fontSize: '0.75rem',
                          }}
                        >
                          {isPeeking && expandedQueue === q.name && peeked === null ? (
                            <p style={{ color: 'var(--text-2)' }}>Fetching messages…</p>
                          ) : Array.isArray(peeked) && peeked.length === 0 ? (
                            <p style={{ color: 'var(--text-2)' }}>No messages in queue</p>
                          ) : Array.isArray(peeked) ? (
                            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: 'var(--text-2)' }}>
                              {JSON.stringify(peeked, null, 2)}
                            </pre>
                          ) : null}
                        </div>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div
        className="kpi-card"
        style={{
          padding: 'var(--space-2)',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', margin: '0 0 12px' }}>
          Recent queue activity (when messages are pushed)
        </p>
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 200, fontSize: '0.8rem' }}>
          {queueActivityLogs.length === 0 ? (
            <p style={{ color: 'var(--text-2)' }}>
              No queue push activity yet. When jobs are queued to OCR or LLM, they will appear here.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {queueActivityLogs.map((log) => {
                const queueName = getQueueNameFromMessage(log.message)
                const payloadDesc = describePayload(log)
                const isError = log.message.includes('failed')
                return (
                  <li
                    key={log.id}
                    style={{
                      padding: '10px 0',
                      borderBottom: '1px solid var(--line)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <span className="mono" style={{ color: 'var(--text-2)', fontSize: '0.75rem' }}>
                      {formatTime(log.created_at)}
                    </span>
                    {log.job_id && (
                      <span className="mono" style={{ color: 'var(--indigo)', fontSize: '0.75rem' }}>
                        {log.job_id.slice(0, 8)}…
                      </span>
                    )}
                    {queueName && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: 'var(--bg-3)',
                          border: '1px solid var(--line)',
                          fontSize: '0.75rem',
                          color: 'var(--text-1)',
                        }}
                      >
                        → {queueName}
                      </span>
                    )}
                    {payloadDesc && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>({payloadDesc})</span>
                    )}
                    <span style={{ color: isError ? 'var(--red)' : 'var(--text-1)', flex: '1 1 100%' }}>
                      {log.message}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
