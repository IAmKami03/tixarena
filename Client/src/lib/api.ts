import axios from 'axios'

// Tolerates VITE_API_URL being set either to the bare domain
// (https://eventra-back.vercel.app) or already including the API prefix
// (https://eventra-back.vercel.app/api/v1) — the current .env has the bare
// domain, which without this would send every request to the wrong path
// (e.g. /auth/login instead of /api/v1/auth/login) and 404 silently.
function resolveBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL
  if (!raw) return '/api/v1'
  const trimmed = raw.replace(/\/+$/, '')
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`
}

const BASE_URL = resolveBaseUrl()

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Matches server/src/lib/responseHandler.ts — every endpoint replies with
// this envelope. We unwrap it here so the rest of the app just deals with
// typed data, instead of every call site reaching into `.body`.
type ApiEnvelope<T> = { success: boolean; message: string; body: T }

async function request<T>(
  method: string,
  path: string,
  options?: { data?: unknown; params?: Record<string, unknown> }
): Promise<{ data: T; message: string }> {
  try {
    const response = await axiosClient.request<ApiEnvelope<T>>({
      method,
      url: path,
      data: options?.data,
      params: options?.params,
    })
    return { data: response.data.body, message: response.data.message }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const { message } = error.response.data ?? {}
      throw new Error(message || 'Request failed', { cause: error })
    }
    throw new Error('Network error', { cause: error })
  }
}

// Separate from `request` because file uploads need the default
// `Content-Type: application/json` header (set globally on axiosClient)
// removed for this call specifically — otherwise Axios won't replace it
// with the `multipart/form-data; boundary=...` header it auto-generates
// for FormData bodies, and the server never sees the file (req.file stays
// undefined).
async function requestForm<T>(
  method: string,
  path: string,
  formData: FormData
): Promise<{ data: T; message: string }> {
  try {
    const response = await axiosClient.request<ApiEnvelope<T>>({
      method,
      url: path,
      data: formData,
      headers: { 'Content-Type': undefined },
    })
    return { data: response.data.body, message: response.data.message }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const { message } = error.response.data ?? {}
      throw new Error(message || 'Request failed', { cause: error })
    }
    throw new Error('Network error', { cause: error })
  }
}

export const api = {
  get: <T>(path: string, params?: Record<string, unknown>) => request<T>('GET', path, { params }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { data: body }),
  postForm: <T>(path: string, formData: FormData) => requestForm<T>('POST', path, formData),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, { data: body }),
  delete: <T>(path: string) => request<T>('DELETE', path),
}