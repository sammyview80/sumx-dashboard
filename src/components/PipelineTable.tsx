import type { PipelineItem } from '../types/dashboard'

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: 'var(--emerald)',
  SUCCESS: 'var(--emerald)',
  FAILED: 'var(--red)',
  ERROR: 'var(--red)',
  WARNING: 'var(--amber)',
  UPLOADED: 'var(--indigo)',
  PENDING: 'var(--amber)',
  PROCESSING: 'var(--indigo)',
  RUNNING: 'var(--indigo)',
}

function formatTime(iso: string) {
  try {
    const parsed = new Date(iso)
    if (Number.isNaN(parsed.getTime())) return '—'
    return parsed.toLocaleString()
  } catch {
    return '—'
  }
}

function formatSeconds(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return '—'
  return `${value.toFixed(2)}s`
}

function formatMegabytes(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return '—'
  return `${value.toFixed(2)} MB`
}

interface PipelineTableProps {
  items: PipelineItem[]
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onOpenJob?: (jobId: string) => void
  onDeleteJob?: (jobId: string) => void
  hasAppliedFilter: boolean
  isLoading?: boolean
}

export function PipelineTable({
  items,
  page,
  pageSize,
  total,
  onPageChange,
  onOpenJob,
  onDeleteJob,
  hasAppliedFilter,
  isLoading = false,
}: PipelineTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const canShowPagination = hasAppliedFilter && !isLoading && total > 0

  return (
    <section
      style={{
        background: 'var(--bg-2)',
        border: '1px solid var(--line)',
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-1) var(--space-2)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-2)' }}>
          Processing Pipeline
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>
          {hasAppliedFilter ? `${total} result${total === 1 ? '' : 's'}` : 'Apply a filter to load jobs'}
        </span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table aria-busy={isLoading} style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1080 }}>
          <thead>
            <tr style={{ background: 'var(--bg-3)' }}>
              <Th>Job</Th>
              <Th>Owner / Stage</Th>
              <Th>Status</Th>
              <Th>Timing</Th>
              <Th>Storage</Th>
              <Th>Resources</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '85%', height: 12, marginBottom: 8 }} />
                    <div className="skeleton skeleton-line" style={{ width: '95%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '55%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '58%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '50%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '42%', height: 20, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '92%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '82%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '72%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '64%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '48%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '96%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div className="skeleton skeleton-line" style={{ width: '60%', height: 10, marginBottom: 6 }} />
                    <div className="skeleton skeleton-line" style={{ width: '56%', height: 10 }} />
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 6 }} />
                      <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 6 }} />
                      <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 6 }} />
                    </div>
                  </td>
                </tr>
              ))
            ) : !hasAppliedFilter ? (
              <tr>
                <td colSpan={7} style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--text-2)' }}>
                  Apply at least one filter to load jobs.
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--text-2)' }}>
                  No jobs match the selected filters.
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr
                  key={row.job_id + row.id}
                  style={{ borderTop: '1px solid var(--line)' }}
                >
                  <td style={tdStyle}>
                    <div style={{ display: 'grid', gap: 4 }}>
                      <strong style={{ color: 'var(--text-0)' }}>{row.filename}</strong>
                      <div className="mono" style={metaStyle}>
                        job_id: {row.job_id}
                      </div>
                      <div className="mono" style={metaStyle}>
                        id: {row.id}
                      </div>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'grid', gap: 4 }}>
                      <div className="mono" style={metaStyle}>
                        user_id: {row.user_id}
                      </div>
                      <div className="mono" style={metaStyle}>
                        process: {row.process_name}
                      </div>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span
                      title={row.status_tooltip ?? undefined}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: `${STATUS_COLORS[row.status] ?? 'var(--bg-3)'}22`,
                        border: `1px solid ${STATUS_COLORS[row.status] ?? 'var(--line)'}`,
                        fontSize: '0.75rem',
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: STATUS_COLORS[row.status] ?? 'var(--text-2)',
                        }}
                      />
                      {row.status}
                    </span>
                    <div style={{ ...metaStyle, marginTop: 6, maxWidth: 260 }}>
                      {row.status_tooltip ?? 'status_tooltip: —'}
                    </div>
                  </td>
                  <td style={tdStyle} className="mono">
                    <div style={{ display: 'grid', gap: 4 }}>
                      <div style={metaStyle}>created: {formatTime(row.created_at)}</div>
                      <div style={metaStyle}>duration: {formatSeconds(row.duration_s)}</div>
                      <div style={metaStyle}>queue: {formatSeconds(row.queue_time_s)}</div>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'grid', gap: 4 }}>
                      <div style={metaStyle}>size: {formatMegabytes(row.file_size_mb)}</div>
                      <div className="mono" style={{ ...metaStyle, maxWidth: 280, wordBreak: 'break-word' }}>
                        blob: {row.blob_path ?? '—'}
                      </div>
                    </div>
                  </td>
                  <td style={tdStyle} className="mono">
                    <div style={{ display: 'grid', gap: 4 }}>
                      <div style={metaStyle}>
                        cpu: {Number.isFinite(row.cpu_percent) ? `${row.cpu_percent.toFixed(2)}%` : '—'}
                      </div>
                      <div style={metaStyle}>
                        memory: {Number.isFinite(row.memory_mb) ? `${row.memory_mb.toFixed(2)} MB` : '—'}
                      </div>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <button
                      type="button"
                      aria-label="View"
                      onClick={() => onOpenJob?.(row.job_id)}
                      style={btnStyle}
                    >
                      👁
                    </button>
                    <button
                      type="button"
                      aria-label="Delete"
                      onClick={() => onDeleteJob?.(row.job_id)}
                      style={btnStyle}
                    >
                      🗑
                    </button>
                    <button type="button" aria-label="More" style={btnStyle}>
                      ⋯
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-1) var(--space-2)',
          borderTop: '1px solid var(--line)',
        }}
      >
        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>
          {hasAppliedFilter ? `Page ${page} of ${totalPages}` : 'Filters required'}
        </span>
        {canShowPagination ? (
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              style={pageBtnStyle}
            >
              ‹
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = i + 1
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  style={{ ...pageBtnStyle, ...(p === page ? { background: 'var(--indigo)', color: 'white' } : {}) }}
                >
                  {p}
                </button>
              )
            })}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              style={pageBtnStyle}
            >
              ›
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>
            {isLoading ? 'Loading jobs…' : 'No pages yet'}
          </span>
        )}
      </div>
    </section>
  )
}

const Th = ({ children }: { children: React.ReactNode }) => (
  <th
    style={{
      textAlign: 'left',
      padding: '8px 16px',
      fontSize: '0.65rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color: 'var(--text-2)',
      fontWeight: 600,
      borderBottom: '1px solid var(--line)',
    }}
  >
    {children}
  </th>
)

const tdStyle: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: '0.8rem',
  color: 'var(--text-1)',
  verticalAlign: 'middle',
}

const metaStyle: React.CSSProperties = {
  fontSize: '0.72rem',
  color: 'var(--text-2)',
}

const btnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 6,
  border: '1px solid var(--line)',
  background: 'var(--bg-3)',
  color: 'var(--text-1)',
  cursor: 'pointer',
  marginRight: 4,
}

const pageBtnStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid var(--line)',
  background: 'var(--bg-3)',
  color: 'var(--text-1)',
  cursor: 'pointer',
  fontSize: '0.8rem',
}
