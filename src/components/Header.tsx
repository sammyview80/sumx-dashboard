import type { SystemStatus } from '../types/dashboard'

export type DashboardTab = 'overview' | 'jobs' | 'queues' | 'logs'

interface HeaderProps {
  systemStatus: SystemStatus | undefined
  apiVersion: string
  clientOptions: { id: string; label: string }[]
  selectedClient: string
  onClientChange: (id: string) => void
  onRefresh: () => void
  isRefreshing?: boolean
  activeTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Header({
  systemStatus,
  apiVersion,
  clientOptions,
  selectedClient,
  onClientChange,
  onRefresh,
  isRefreshing = false,
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const workers = systemStatus?.workers
  const nodes = workers?.nodes ?? []

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-1) var(--space-3)',
        background: 'var(--bg-2)',
        borderBottom: '1px solid var(--line)',
        flexWrap: 'wrap',
        gap: 'var(--space-2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span className="mono" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
          SUMX CORE
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              background: 'var(--bg-3)',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: workers?.active === workers?.total ? 'var(--emerald)' : 'var(--amber)',
              }}
            />
            Worker Nodes ({workers?.active ?? 0}/{workers?.total ?? 0})
          </span>
          {nodes.slice(0, 4).map((n) => (
            <span
              key={n.id}
              title={n.label}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: n.status === 'OK' ? 'var(--emerald)' : 'var(--amber)',
              }}
            />
          ))}
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              background: 'var(--bg-3)',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)' }} />
            Redis: {systemStatus?.redis ?? '—'}
          </span>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              background: 'var(--bg-3)',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)' }} />
            Azure: {systemStatus?.azure ?? '—'}
          </span>
        </div>
      </div>

      <nav style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Tab active={activeTab === 'overview'} onClick={() => onTabChange('overview')}>Overview</Tab>
        <Tab active={activeTab === 'jobs'} onClick={() => onTabChange('jobs')}>Jobs</Tab>
        <Tab active={activeTab === 'queues'} onClick={() => onTabChange('queues')}>Queues</Tab>
        <Tab active={activeTab === 'logs'} onClick={() => onTabChange('logs')}>Logs</Tab>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          style={{
            height: 36,
            borderRadius: 8,
            border: '1px solid var(--line)',
            background: 'var(--bg-3)',
            color: 'var(--text-1)',
            cursor: 'pointer',
            fontSize: '0.8rem',
            padding: '0 10px',
          }}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <select
          value={apiVersion}
          readOnly
          style={{
            background: 'var(--bg-3)',
            border: '1px solid var(--line)',
            color: 'var(--text-1)',
            padding: '6px 10px',
            borderRadius: 6,
            fontSize: '0.8rem',
          }}
        >
          <option>{apiVersion}</option>
        </select>
        <select
          value={selectedClient}
          onChange={(e) => onClientChange(e.target.value)}
          style={{
            background: 'var(--bg-3)',
            border: '1px solid var(--line)',
            color: 'var(--text-1)',
            padding: '6px 10px',
            borderRadius: 6,
            fontSize: '0.8rem',
          }}
        >
          <option value="">All</option>
          {clientOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => !isRefreshing && onRefresh()}
          disabled={isRefreshing}
          aria-label="Refresh"
          title={isRefreshing ? 'Refreshing…' : 'Refresh data'}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            border: '1px solid var(--line)',
            background: isRefreshing ? 'var(--bg-2)' : 'var(--bg-3)',
            color: isRefreshing ? 'var(--text-2)' : 'var(--text-1)',
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            opacity: isRefreshing ? 0.7 : 1,
          }}
        >
          ↻
        </button>
        <a
          href="/api/v1/dashboard-auth/logout"
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid var(--line)',
            background: 'var(--bg-3)',
            color: 'var(--text-2)',
            fontSize: '0.8rem',
            textDecoration: 'none',
          }}
        >
          Log out
        </a>
      </div>
    </header>
  )
}

function Tab({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '6px 12px',
        borderRadius: 6,
        fontSize: '0.8rem',
        background: active ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
        color: active ? 'var(--text-0)' : 'var(--text-2)',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  )
}
