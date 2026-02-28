import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getKpi,
  getPipeline,
  getQueues,
  getLogs,
  deleteJob as deleteJobApi,
  getJobOpenUrl,
  peekQueueMessages,
  type PipelineParams,
  type LogsParams,
} from '../api/endpoints/monitoring'

export const QUERY_KEYS = {
  kpi: ['monitoring', 'kpi'] as const,
  pipeline: (p: PipelineParams) => ['monitoring', 'pipeline', p] as const,
  queues: ['monitoring', 'queues'] as const,
  logs: (p: LogsParams) => ['monitoring', 'logs', p] as const,
}

const STALE_TIME = 30_000

export function useKpi(options?: { enabled?: boolean; recentLogs?: number }) {
  const { enabled = true, recentLogs = 20 } = options ?? {}
  return useQuery({
    queryKey: [...QUERY_KEYS.kpi, recentLogs],
    queryFn: () => getKpi(recentLogs),
    staleTime: STALE_TIME,
    enabled,
  })
}

export function usePipeline(params: PipelineParams = {}, options?: { enabled?: boolean }) {
  const { enabled = true } = options ?? {}
  return useQuery({
    queryKey: QUERY_KEYS.pipeline(params),
    queryFn: () => getPipeline(params),
    staleTime: STALE_TIME,
    enabled,
  })
}

export function useQueues(options?: { enabled?: boolean }) {
  const { enabled = true } = options ?? {}
  return useQuery({
    queryKey: QUERY_KEYS.queues,
    queryFn: getQueues,
    staleTime: STALE_TIME,
    enabled,
  })
}

export function useLogs(params: LogsParams = {}, options?: { enabled?: boolean }) {
  const { limit = 50, level } = params
  const { enabled = true } = options ?? {}
  return useQuery({
    queryKey: QUERY_KEYS.logs({ limit, level }),
    queryFn: () => getLogs({ limit, level }),
    staleTime: STALE_TIME,
    enabled,
  })
}

export function usePeekQueueMessages() {
  return useMutation({
    mutationFn: ({ queueName, max }: { queueName: string; max?: number }) =>
      peekQueueMessages(queueName, max ?? 20),
  })
}

function invalidateMonitoring(qc: ReturnType<typeof useQueryClient>) {
  return qc.invalidateQueries({ queryKey: ['monitoring'] })
}

export function useRefreshAll() {
  const queryClient = useQueryClient()
  return () => invalidateMonitoring(queryClient)
}

export function useDeleteJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteJobApi,
    onSuccess: () => {
      invalidateMonitoring(queryClient)
    },
  })
}

export function useJobOpenUrl() {
  return useMutation({
    mutationFn: getJobOpenUrl,
  })
}
