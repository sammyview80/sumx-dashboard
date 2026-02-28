import { apiClient } from '../client'
import type {
  DashboardData,
  KpiResponse,
  PipelineResponse,
  QueuesResponse,
  LogsResponse,
} from '../../types/dashboard'

const PREFIX = '/api/v1/monitoring'

export interface PipelineParams {
  page?: number
  page_size?: number
  q?: string
  status?: string
  stage?: string
}

export interface DashboardDataParams extends PipelineParams {}

/** Legacy single payload; prefer getKpi + getPipeline per tab */
export async function getDashboardData(params: DashboardDataParams = {}): Promise<DashboardData> {
  const { data } = await apiClient.get<DashboardData>(`${PREFIX}/data`, { params })
  return data
}

export async function getKpi(recentLogs = 20): Promise<KpiResponse> {
  const { data } = await apiClient.get<KpiResponse>(`${PREFIX}/kpi`, {
    params: { recent_logs: recentLogs },
  })
  return data
}

export async function getPipeline(params: PipelineParams = {}): Promise<PipelineResponse> {
  const { data } = await apiClient.get<PipelineResponse>(`${PREFIX}/pipeline`, { params })
  return data
}

export async function getQueues(): Promise<QueuesResponse> {
  const { data } = await apiClient.get<QueuesResponse>(`${PREFIX}/queues`)
  return data
}

export interface LogsParams {
  limit?: number
  /** Comma-separated: INFO, ERROR, WARNING, SUCCESS */
  level?: string
}

export async function getLogs(params: LogsParams = {}): Promise<LogsResponse> {
  const { limit = 50, level } = params
  const { data } = await apiClient.get<LogsResponse>(`${PREFIX}/logs`, {
    params: { limit, ...(level ? { level } : {}) },
  })
  return data
}

export async function deleteJob(jobId: string): Promise<void> {
  await apiClient.delete(`${PREFIX}/job/${encodeURIComponent(jobId)}`)
}

export async function getJobOpenUrl(jobId: string): Promise<{ url: string }> {
  const { data } = await apiClient.get<{ url: string }>(
    `${PREFIX}/job/${encodeURIComponent(jobId)}/open-url`
  )
  return data
}

export async function getQueueStats(): Promise<{ queues: QueuesResponse['queues'] }> {
  const { data } = await apiClient.get(`${PREFIX}/queues/stats`)
  return data
}

export async function peekQueueMessages(
  queueName: string,
  maxMessages = 10
): Promise<{ messages: unknown[]; queue_name: string }> {
  const { data } = await apiClient.get<{ messages: unknown[]; queue_name: string }>(
    `${PREFIX}/queues/${encodeURIComponent(queueName)}/messages`,
    { params: { max: maxMessages } }
  )
  return data
}
