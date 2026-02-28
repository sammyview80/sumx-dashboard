import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts'
import type { KpiResponse } from '../types/dashboard'

interface KPICardsProps {
  data: KpiResponse | undefined
}

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444']

export function KPICards({ data }: KPICardsProps) {
  const trend = data?.process_time_trend
  const queueTrend = data?.queue_backlog_trend
  const totalBacklog = data?.queues?.reduce((s, q) => s + (q.active_message_count ?? 0), 0) ?? 0
  const avgTimes = data?.avg_times ?? []
  const durations = (data?.metrics ?? []).map((m) => m.duration_s).filter((d) => d > 0)
  const avgDuration = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0
  const variance =
    durations.length && avgDuration
      ? durations.reduce((s, d) => s + (d - avgDuration) ** 2, 0) / durations.length
      : 0
  const tiqData = data?.tiq_data ?? []
  const success24 = data?.job_success_24h ?? 0
  const success1h = data?.job_success_1h ?? 0
  const total = Object.values(data?.status_map ?? {}).reduce((a, b) => a + b, 0)
  const completed = (data?.status_map?.COMPLETED ?? 0) + (data?.status_map?.SUCCESS ?? 0)
  const successRate = total > 0 ? (completed / total) * 100 : 0

  const sparkData = durations.slice(0, 20).reverse().map((v, i) => ({ i, v }))
  const heatmapCols = 6
  const heatmapRows = 24
  const heatmapCells = heatmapRows * heatmapCols
  const heatmapFill = successRate >= 80 ? 'var(--emerald)' : successRate >= 50 ? 'var(--amber)' : 'var(--red)'

  return (
    <div className="kpi-grid">
      {/* Total Process Time */}
      <Card title="Total Process Time" className="kpi-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            {avgDuration.toFixed(2)}s
          </span>
          {sparkData.length > 0 && (
            <ResponsiveContainer width={120} height={36}>
              <LineChart data={sparkData}>
                <Line type="monotone" dataKey="v" stroke="var(--indigo)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        {trend && (
          <span style={{ color: trend.direction === 'up' ? 'var(--emerald)' : 'var(--text-2)', fontSize: '0.75rem' }}>
            {trend.direction === 'up' ? '+' : trend.direction === 'down' ? '−' : ''}{trend.value}% in last 2h
          </span>
        )}
        <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'var(--text-2)' }}>
          Distribution variance: {variance.toFixed(1)}s
        </p>
        {data?.histogram && data.histogram.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: 4 }}>
              Distribution last 100 process times
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart data={data.histogram} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                <XAxis dataKey="bin" tick={{ fontSize: 10 }} stroke="var(--text-2)" />
                <YAxis hide />
                <Bar dataKey="count" fill="var(--indigo)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Queue Backlog */}
      <Card title="Queue Backlog" className="kpi-card">
        <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          {totalBacklog} messages
        </span>
        {queueTrend && (
          <span style={{ color: queueTrend.direction === 'up' ? 'var(--emerald)' : 'var(--text-2)', fontSize: '0.75rem' }}>
            {queueTrend.direction === 'up' ? '↑' : '↓'} {queueTrend.value}%
          </span>
        )}
        <p style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>
          Avg TIQ: 0.3s / Max TIQ: 0.9s
        </p>
        {tiqData.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', marginBottom: 4 }}>
              Time-in-queue (TIQ)
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart data={tiqData} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="var(--text-2)" />
                <YAxis hide />
                <Bar dataKey="count" fill="var(--indigo)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Avg CPU Usage */}
      <Card title="Avg CPU Usage" className="kpi-card">
        <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          {avgTimes.length
            ? (avgTimes.reduce((s, a) => s + (a.avg_cpu ?? 0), 0) / avgTimes.length).toFixed(1)
            : '0'}% per thread
        </span>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            {avgTimes.slice(0, 4).map((a, i) => (
              <div key={a.process_name + i} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-2)', marginBottom: 2 }}>{a.process_name}</div>
                <div
                  style={{
                    height: 8,
                    background: 'var(--bg-3)',
                    borderRadius: 4,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, a.avg_cpu ?? 0)}%`,
                      height: '100%',
                      background: 'var(--emerald)',
                      borderRadius: 4,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <ResponsiveContainer width={80} height={80}>
            <PieChart>
              <Pie
                data={avgTimes.slice(0, 4).map((a, i) => ({ name: a.process_name, value: a.avg_cpu ?? 0 }))}
                cx="50%"
                cy="50%"
                innerRadius={24}
                outerRadius={36}
                paddingAngle={2}
                dataKey="value"
              >
                {avgTimes.slice(0, 4).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Job Success Rate - tall; fixed heatmap size so layout doesn't fluctuate */}
      <Card title="Job Success Rate" tall className="kpi-card kpi-card-tall">
        <span className="mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--emerald)' }}>
          {(data?.job_success_24h ?? successRate).toFixed(1)}%
        </span>
        <p style={{ margin: '2px 0 0', fontSize: '0.7rem', color: 'var(--text-2)' }}>
          24h: {success24.toFixed(1)}% / 1h: {success1h.toFixed(1)}%
        </p>
        {sparkData.length > 0 && (
          <ResponsiveContainer width="100%" height={32}>
            <LineChart data={sparkData}>
              <Line type="monotone" dataKey="v" stroke="var(--emerald)" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
        <div className="heatmap-container" aria-hidden>
          {Array.from({ length: heatmapCells }, (_, i) => (
            <div
              key={i}
              className="heatmap-cell"
              style={{ background: heatmapFill }}
            />
          ))}
        </div>
      </Card>
    </div>
  )
}

function Card({
  title,
  children,
  tall,
  className = '',
}: {
  title: string
  children: React.ReactNode
  tall?: boolean
  className?: string
}) {
  return (
    <article className={`${className} ${tall ? 'kpi-card-tall' : ''}`.trim()}>
      <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-2)', margin: '0 0 6px' }}>
        {title}
      </p>
      {children}
    </article>
  )
}
