/** Status filter options (Job.status) */
export const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'UPLOADED', label: 'Uploaded' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'PENDING', label: 'Pending' },
] as const

/** Stage filter options (process_name: upload, split, queue) */
export const STAGE_OPTIONS = [
  { value: '', label: 'All stages' },
  { value: 'upload', label: 'Upload' },
  { value: 'split', label: 'Split' },
  { value: 'queue', label: 'Queue' },
  { value: 'ocr', label: 'OCR' },
  { value: 'llm', label: 'LLM' },
] as const

const selectStyle: React.CSSProperties = {
  padding: '8px 12px',
  background: 'var(--bg-3)',
  border: '1px solid var(--line)',
  borderRadius: 6,
  color: 'var(--text-1)',
  fontSize: '0.8rem',
  minWidth: 140,
}

interface FilterBarProps {
  status: string
  stage: string
  searchQuery: string
  onStatusChange: (v: string) => void
  onStageChange: (v: string) => void
  onSearchChange: (v: string) => void
}

export function FilterBar({
  status,
  stage,
  searchQuery,
  onStatusChange,
  onStageChange,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div
      className="filter-bar"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--space-2)',
        padding: 'var(--space-2)',
        background: 'var(--bg-2)',
        border: '1px solid var(--line)',
        borderRadius: 8,
        marginBottom: 'var(--space-2)',
      }}
    >
      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-2)', marginRight: 4 }}>
        Filters
      </span>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>Status</span>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          style={selectStyle}
          aria-label="Filter by job status"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value || 'all'} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>Stage</span>
        <select
          value={stage}
          onChange={(e) => onStageChange(e.target.value)}
          style={selectStyle}
          aria-label="Filter by pipeline stage"
        >
          {STAGE_OPTIONS.map((o) => (
            <option key={o.value || 'all'} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1', minWidth: 180 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>Search</span>
        <input
          type="search"
          placeholder="ID or filename..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            ...selectStyle,
            flex: 1,
            minWidth: 160,
          }}
          aria-label="Search by job ID or filename"
        />
      </label>
    </div>
  )
}
