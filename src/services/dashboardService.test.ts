import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderHook } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useKpi, usePipeline, useQueues, useLogs } from './dashboardService'

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return createElement(QueryClientProvider, { client }, children)
}

describe('dashboardService', () => {
  it('useKpi returns loading state initially when enabled', () => {
    const { result } = renderHook(() => useKpi({ enabled: true }), { wrapper })
    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('usePipeline returns loading state initially when enabled', () => {
    const { result } = renderHook(() => usePipeline({ page: 1, page_size: 10 }, { enabled: true }), { wrapper })
    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('useQueues is disabled when enabled: false', () => {
    const { result } = renderHook(() => useQueues({ enabled: false }), { wrapper })
    expect(result.current.isFetching).toBe(false)
  })

  it('useLogs is disabled when enabled: false', () => {
    const { result } = renderHook(() => useLogs({ limit: 50 }, { enabled: false }), { wrapper })
    expect(result.current.isFetching).toBe(false)
  })
})
