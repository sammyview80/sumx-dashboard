import { apiClient } from '../client'

const PREFIX = `${import.meta.env.VITE_API_URL}/api/v1/dashboard-auth`

export interface RequestTokenResponse {
  success: boolean
  message: string
}

export interface VerifyTokenResponse {
  success: boolean
  message: string
  redirect: string
}

export interface MeResponse {
  email: string
}

export async function requestToken(): Promise<RequestTokenResponse> {
  console.log('PREFIX', PREFIX, import.meta.env)
  const { data } = await apiClient.post<RequestTokenResponse>(`${PREFIX}/request-token`)
  return data
}

export async function verifyToken(token: string): Promise<VerifyTokenResponse> {
  const { data } = await apiClient.post<VerifyTokenResponse>(`${PREFIX}/verify-token`, {
    token: token.trim(),
  })
  return data
}

export async function getMe(): Promise<MeResponse> {
  const { data } = await apiClient.get<MeResponse>(`${PREFIX}/me`)
  return data
}
