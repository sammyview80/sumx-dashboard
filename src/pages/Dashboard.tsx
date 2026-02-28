import { useState, useEffect } from 'react'
import {
  useKpi,
  usePipeline,
  useQueues,
  useLogs,
  useRefreshAll,
  useDeleteJob,
  useJobOpenUrl,
  usePeekQueueMessages,
} from '../services/dashboardService'
import { Header } from '../components/Header'
import type { DashboardTab } from '../components/Header'
import { KPICards } from '../components/KPICards'
import { PipelineTable } from '../components/PipelineTable'
import { Sidebar } from '../components/Sidebar'
import { QueuesView } from '../components/QueuesView'
import { LogsView } from '../components/LogsView'
import { FilterBar } from '../components/FilterBar'

const PAGE_SIZE = 10
const THEME_STORAGE_KEY = 'sumx-dashboard-theme'
type Theme = 'dark' | 'light'

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // Ignore storage read failures and fall back to system preference.
  }

  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function Dashboard() {
  const [page, setPage] = useState(1)
  const [filterInput, setFilterInput] = useState('')
  const [filterQuery, setFilterQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [selectedClient, setSelectedClient] = useState('')
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [logLevelFilter, setLogLevelFilter] = useState<string>('')
  const [peekedQueue, setPeekedQueue] = useState<{ queueName: string; messages: unknown[] } | null>(null)
  const [theme, setTheme] = useState<Theme>(resolveInitialTheme)

  useEffect(() => {
    const normalizedInput = filterInput.trim()
    if (normalizedInput === filterQuery) return
    const t = window.setTimeout(() => {
      setFilterQuery(normalizedInput)
      setPage(1)
    }, 400)
    return () => window.clearTimeout(t)
  }, [filterInput, filterQuery])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage write failures to keep theme switching functional.
    }
  }, [theme])

  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  const handleStageChange = (value: string) => {
    setStageFilter(value)
    setPage(1)
  }

  const hasFilterInput = Boolean(filterInput.trim() || statusFilter || stageFilter)
  const hasAppliedFilter = Boolean(filterQuery || statusFilter || stageFilter)
  const isPipelineTab = activeTab === 'overview' || activeTab === 'jobs'
  const isFilterDebouncing = filterInput.trim() !== filterQuery

  const pipelineParams = {
    page,
    page_size: PAGE_SIZE,
    q: filterQuery || undefined,
    status: statusFilter || undefined,
    stage: stageFilter || undefined,
  }

  const kpiQuery = useKpi({ enabled: activeTab === 'overview', recentLogs: 20 })
  const pipelineQuery = usePipeline(pipelineParams, {
    enabled: isPipelineTab && hasAppliedFilter,
  })
  const queuesQuery = useQueues({ enabled: activeTab === 'queues' })
  const logsQuery = useLogs(
    { limit: 50, level: logLevelFilter || undefined },
    { enabled: activeTab === 'logs' }
  )

  const refreshAll = useRefreshAll()
  const deleteJob = useDeleteJob()
  const openUrl = useJobOpenUrl()
  const peekQueue = usePeekQueueMessages()

  const isRefreshing =
    kpiQuery.isFetching || pipelineQuery.isFetching || queuesQuery.isFetching || logsQuery.isFetching

  const handleRefresh = () => {
    if (isRefreshing) return
    refreshAll()
  }

  const handleOpenJob = (jobId: string) => {
    openUrl.mutate(jobId, {
      onSuccess: (res) => {
        if (res?.url) window.open(res.url, '_blank')
      },
    })
  }

  const handleDeleteJob = (jobId: string) => {
    if (window.confirm('Delete this job?')) {
      deleteJob.mutate(jobId)
    }
  }

  const handlePeekQueue = (queueName: string) => {
    peekQueue.mutate(
      { queueName, max: 20 },
      {
        onSuccess: (data) => {
          setPeekedQueue({ queueName: data.queue_name, messages: data.messages })
        },
      }
    )
  }

  const handleToggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  const kpiData = kpiQuery.data
  const pipelineData = pipelineQuery.data
  const queuesData = queuesQuery.data
  const logsData = logsQuery.data

  const error = kpiQuery.error ?? pipelineQuery.error ?? queuesQuery.error ?? logsQuery.error
  const isLoadingOverview = activeTab === 'overview' && kpiQuery.isLoading && !kpiData
  const isLoadingPipelineTable =
    isPipelineTab && hasFilterInput && (isFilterDebouncing || pipelineQuery.isLoading || pipelineQuery.isFetching)
  const isLoadingQueues = activeTab === 'queues' && queuesQuery.isLoading && !queuesData
  const isLoadingLogs = activeTab === 'logs' && logsQuery.isLoading && !logsData

  if (error) {
    return (
      <div style={{ padding: 24, color: 'var(--red)' }}>
        Failed to load: {(error as Error).message}. You may need to log in again.
      </div>
    )
  }

  return (
    <div className="dashboard-root">
      <Header
        systemStatus={kpiData?.system_status}
        apiVersion={kpiData?.system_status?.version ?? 'v2.1.0'}
        clientOptions={kpiData?.clients ?? []}
        selectedClient={selectedClient}
        onClientChange={setSelectedClient}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      <div className="dashboard-body">
        <main className="dashboard-main">
          {activeTab === 'overview' && (
            <>
              {isLoadingOverview ? (
                <OverviewSkeleton />
              ) : (
                <>
                  <KPICards data={kpiData} />
                  <FilterBar
                    status={statusFilter}
                    stage={stageFilter}
                    searchQuery={filterInput}
                    onStatusChange={handleStatusChange}
                    onStageChange={handleStageChange}
                    onSearchChange={setFilterInput}
                  />
                  <PipelineTable
                    items={pipelineData?.items ?? []}
                    page={pipelineData?.page ?? 1}
                    pageSize={pipelineData?.page_size ?? PAGE_SIZE}
                    total={pipelineData?.total ?? 0}
                    onPageChange={setPage}
                    onOpenJob={handleOpenJob}
                    onDeleteJob={handleDeleteJob}
                    hasAppliedFilter={hasFilterInput}
                    isLoading={isLoadingPipelineTable}
                  />
                </>
              )}
            </>
          )}

          {activeTab === 'jobs' && (
            <>
              <FilterBar
                status={statusFilter}
                stage={stageFilter}
                searchQuery={filterInput}
                onStatusChange={handleStatusChange}
                onStageChange={handleStageChange}
                onSearchChange={setFilterInput}
              />
              <PipelineTable
                items={pipelineData?.items ?? []}
                page={pipelineData?.page ?? page}
                pageSize={pipelineData?.page_size ?? PAGE_SIZE}
                total={pipelineData?.total ?? 0}
                onPageChange={setPage}
                onOpenJob={handleOpenJob}
                onDeleteJob={handleDeleteJob}
                hasAppliedFilter={hasFilterInput}
                isLoading={isLoadingPipelineTable}
              />
            </>
          )}

          {activeTab === 'queues' && (
            isLoadingQueues ? (
              <SectionSkeleton rows={8} />
            ) : (
              <QueuesView
                queues={queuesData?.queues ?? []}
                queueActivity={queuesData?.queue_activity}
                onPeekMessages={handlePeekQueue}
                peekedMessages={peekedQueue}
                isPeeking={peekQueue.isPending}
              />
            )
          )}

          {activeTab === 'logs' && (
            isLoadingLogs ? (
              <SectionSkeleton rows={10} />
            ) : (
              <LogsView
                logs={logsData?.logs ?? []}
                levelFilter={logLevelFilter}
                onLevelFilterChange={setLogLevelFilter}
              />
            )
          )}
        </main>
        {activeTab === 'overview' && (
          <aside className="dashboard-sidebar">
            <Sidebar data={kpiData} />
          </aside>
        )}
      </div>
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <>
      <div className="kpi-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`kpi-skeleton-${i}`} className="kpi-card">
            <div className="skeleton" style={{ height: 12, width: '48%', borderRadius: 6, marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 52, width: '100%', borderRadius: 6, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 10, width: '76%', borderRadius: 6 }} />
          </div>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-1)',
          padding: 'var(--space-2)',
          background: 'var(--bg-2)',
          border: '1px solid var(--line)',
          borderRadius: 8,
          marginBottom: 'var(--space-2)',
        }}
      >
        <div className="skeleton" style={{ height: 34, width: 160, borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 34, width: 160, borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 34, flex: 1, borderRadius: 6 }} />
      </div>
      <SectionSkeleton rows={7} />
    </>
  )
}

function SectionSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      style={{
        padding: 'var(--space-2)',
        background: 'var(--bg-2)',
        border: '1px solid var(--line)',
        borderRadius: 8,
      }}
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={`section-skeleton-${i}`}
          className="skeleton"
          style={{
            height: 14,
            width: `${92 - (i % 3) * 14}%`,
            borderRadius: 6,
            marginBottom: i === rows - 1 ? 0 : 12,
          }}
        />
      ))}
    </div>
  )
}
