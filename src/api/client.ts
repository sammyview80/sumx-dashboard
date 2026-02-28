import axios from 'axios'

const baseURL =
  import.meta.env.VITE_API_BASE ?? (import.meta.env.DEV ? '' : '/api').replace(/\/?$/, '')

export const apiClient = axios.create({
  baseURL: baseURL || undefined,
  withCredentials: true,
  headers: { Accept: 'application/json' },
  timeout: 30000,
})

apiClient.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      const loginUrl = err.response?.data?.login_url
      const path = window.location.pathname
      if (path !== '/login') {
        if (loginUrl && (loginUrl.startsWith(window.location.origin) || loginUrl.startsWith('http'))) {
          window.location.href = loginUrl
        } else {
          window.location.href = `${window.location.origin}/login`
        }
      }
    }
    return Promise.reject(err)
  }
)
