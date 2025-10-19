// Simple API client for backend integration
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api'

function authHeaders() {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { headers: { ...authHeaders() }, cache: 'no-store' })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPut<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// Orders
export async function getOrdersFromApi(query = '') {
  return apiGet(`/orders${query}`)
}

export async function getOrderByTracking(trackingNumber: string) {
  return apiGet(`/orders/track/${trackingNumber}`)
}

export async function sellerCreateOrder(payload: any) {
  return apiPost('/orders', payload)
}

export async function updateOrderStatus(id: string | number, status: string, note?: string) {
  return apiPut(`/orders/${id}/status`, { status, note })
}

export async function addOrderMedia(id: string | number, type: 'image' | 'video', url: string) {
  return apiPost(`/orders/${id}/media`, { type, url })
}

export async function warehouseAssignShipper(orderId: number, shipperId: number) {
  return apiPost('/warehouse/assign-shipper', { orderId, shipperId })
}

export async function warehouseReceive(trackingNumber: string) {
  return apiPost('/warehouse/receive', { trackingNumber })
}

export async function shipperListOrders(query = '') {
  return apiGet(`/shipper/orders${query}`)
}

export async function shipperUpdateStatus(orderId: number, status: string, note?: string) {
  return apiPost(`/shipper/orders/${orderId}/status`, { status, note })
}

export async function shipperStats(params = '') {
  return apiGet(`/shipper/stats${params}`)
}

