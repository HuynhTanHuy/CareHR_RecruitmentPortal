import axios, { AxiosError } from 'axios'

import type { ApiResult } from '@/models/publicRecruitment'

const baseURL = (import.meta.env.VITE_API_BASE_URL ?? '').trim()

export const apiClient = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
  },
})

export class ApiError extends Error {
  errors: string[]

  constructor(message: string, errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.errors = errors.length > 0 ? errors : [message]
  }
}

function toApiError(payload: ApiResult<unknown> | undefined, fallback: string) {
  const message = payload?.message?.trim() || fallback
  const errors = (payload?.errors ?? []).filter((item) => item?.trim())
  return new ApiError(message, errors)
}

export function unwrapResult<T>(payload: ApiResult<T>): T {
  if (!payload?.success || payload.data == null) {
    throw toApiError(payload, 'Không lấy được dữ liệu từ máy chủ.')
  }
  return payload.data
}

export function toRequestError(error: unknown, fallback: string): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof AxiosError) {
    const payload = error.response?.data as ApiResult<unknown> | undefined
    if (payload && typeof payload === 'object') {
      return toApiError(payload, fallback)
    }
    if (!error.response) {
      return new ApiError(
        'Không kết nối được máy chủ. Vui lòng thử lại sau.',
      )
    }
  }
  return new ApiError(fallback)
}
