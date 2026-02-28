import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { KpiResponse } from '../types/dashboard'

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: 'Processed',
  SUCCESS: 'Processed',
  UPLOADED: 'Uploaded',
  WARNING: 'Warning',
  FAILED: 'Failed',
  ERROR: 'Failed',
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  RUNNING: 'Running',
}

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444']

interface SidebarProps {
  data: KpiResponse | undefined
}

export function Sidebar({ data }: SidebarProps) {
  const statusMap = data?.status_map ?? {}
  const total = Object.values(statusMap).reduce((a, b) => a + b, 0)
  const pieData = Object.entries(statusMap)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: STATUS_LABELS[status] ?? status,
      value: count,
      status,
    }))
  const logs = data?.recent_logs ?? []

  return (
    <aside
      style={{
        width: 280,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
      }}
    >
      <article
        style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--line)',
          borderRadius: 8,
          padding: 'var(--space-2)',
        }}
      >
        <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', margin: '0 0 8px' }}>
          Pipeline Status
        </p>
        <p className="mono" style={{ fontSize: '0.9rem', marginBottom: 8 }}>
          {total} total
        </p>
        {pieData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string, props: { payload: { status: string } }) =>
                    `${value} (${total ? ((value / total) * 100).toFixed(1) : 0}%)`
                  }
                />
                <Legend
                  formatter={(value, entry) => {
                    const item = pieData.find((d) => d.name === value)
                    const count = item?.value ?? 0
                    const pct = total ? ((count / total) * 100).toFixed(1) : '0'
                    return `${value} (${count}, ${pct}%)`
                  }}
                  wrapperStyle={{ fontSize: '0.7rem' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </>
        ) : (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>No status data</p>
        )}
      </article>

      <article
        style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--line)',
          borderRadius: 8,
          padding: 'var(--space-2)',
          flex: 1,
          minHeight: 200,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', margin: '0 0 8px' }}>
          Live Event Stream
        </p>
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            maxHeight: 280,
            fontSize: '0.75rem',
          }}
        >
          {logs.length === 0 ? (
            <p style={{ color: 'var(--text-2)' }}>No events</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '6px 0',
                  borderBottom: '1px solid var(--line)',
                  display: 'flex',
                  gap: 8,
                  alignItems: 'flex-start',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background:
                      log.level === 'ERROR' ? 'var(--red)' : log.level === 'WARNING' ? 'var(--amber)' : 'var(--emerald)',
                    flexShrink: 0,
                    marginTop: 4,
                  }}
                />
                <div>
                  <span className="mono" style={{ color: 'var(--text-2)' }}>
                    {formatTime(log.created_at)} [{log.level}]
                  </span>
                  <div style={{ color: 'var(--text-1)', wordBreak: 'break-word' }}>{log.message}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </article>
    </aside>
  )
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString()
  } catch {
    return '—'
  }
}
