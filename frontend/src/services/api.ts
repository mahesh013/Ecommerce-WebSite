const API = '/api'

export type Account = {
  id: number
  fullName: string
  email: string
  phone: string
  isAdmin: boolean
}
export type Collection = {
  id: number
  name: string
  slug: string
  description: string
  coverImageUrl: string
  coverImageFile?: File
  products: Product[]
  productIds?: number[]
  is_active: boolean
  display_order: number
}
export type Offer = {
  id: number
  title: string
  description: string
  discountType: 'percentage' | 'fixed'
  value: number
  startsAt: string | null
  endsAt: string | null
  is_active: boolean
  collectionIds: number[]
}
import type { Product } from '../types/shop'

export class ApiError extends Error {}
function csrfToken() {
  return document.cookie
    .split('; ')
    .find((part) => part.startsWith('csrftoken='))
    ?.split('=')[1]
}
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase()
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method) && !csrfToken())
    await fetch(`${API}/auth/csrf/`, { credentials: 'include' })
  const headers = new Headers(options.headers)
  if (options.body && !(options.body instanceof FormData))
    headers.set('Content-Type', 'application/json')
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method))
    headers.set('X-CSRFToken', decodeURIComponent(csrfToken() || ''))
  const response = await fetch(`${API}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message =
      typeof data === 'object' ? Object.values(data).flat().join(' ') : 'Request failed'
    throw new ApiError(String(message || `Request failed (${response.status})`))
  }
  return data as T
}
export const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
})
