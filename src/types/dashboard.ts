/** Dashboard API response types (match Python monitoring API) */

export interface WorkerNode {
  id: number
  status: string
  label: string
}

export interface SystemStatus {
  workers: { total: number; active: number; nodes: WorkerNode[] }
  redis: string
  azure: string
  auto_refresh?: boolean
  version: string
}

export interface Trend {
  value: number
  direction: 'up' | 'down' | 'neutral'
}

export interface AvgTime {
  process_name: string
  avg_duration: number
  avg_cpu: number
  avg_mem: number
  trend?: string
}

export interface PipelineItem {
  id: number
  job_id: string
  process_name: string
  duration_s: number
  cpu_percent: number
  memory_mb: number
  created_at: string
  filename: string
  blob_path: string | null
  status: string
  user_id: string
  queue_time_s?: number | null
  file_size_mb?: number | null
  status_tooltip?: string | null
}

export interface PipelineResponse {
  items: PipelineItem[]
  page: number
  page_size: number
  total: number
}

export interface QueueStats {
  name: string
  active_message_count: number
  dead_letter_message_count?: number
  scheduled_message_count?: number
  total_message_count?: number
  health?: string
  throughput?: number
  avg_wait?: string
}

export interface LogEntry {
  id: number
  job_id: string | null
  level: string
  message: string
  created_at: string
  traceback?: string | null
  payload?: Record<string, unknown> | null
  /** Terminal snapshot lines when level is ERROR (from backend) */
  terminal_snapshot?: string[]
}

/** Response from GET /api/v1/monitoring/kpi */
export interface KpiResponse {
  system_status: SystemStatus
  queues: QueueStats[]
  status_map: Record<string, number>
  metrics: PipelineItem[]
  avg_times: AvgTime[]
  histogram: { bin: string; count: number }[]
  tiq_data: { time: string; count: number }[]
  process_time_trend: Trend
  queue_backlog_trend: Trend
  job_success_24h: number
  job_success_1h: number
  clients: { id: string; label: string }[]
  recent_logs: LogEntry[]
}

/** Response from GET /api/v1/monitoring/queues */
export interface QueuesResponse {
  queues: QueueStats[]
  queue_activity: LogEntry[]
}

/** Response from GET /api/v1/monitoring/logs */
export interface LogsResponse {
  logs: LogEntry[]
}

export interface DashboardData {
  metrics: PipelineItem[]
  logs: LogEntry[]
  avg_times: AvgTime[]
  queues: QueueStats[]
  status_map: Record<string, number>
  system_status: SystemStatus
  histogram: { bin: string; count: number }[]
  tiq_data: { time: string; count: number }[]
  process_time_trend: Trend
  queue_backlog_trend: Trend
  job_success_24h: number
  job_success_1h: number
  clients: { id: string; label: string }[]
  pipeline: PipelineResponse
}
