// Simple API client for backend integration
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api-backend'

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

// ---------------- v2 APIs ----------------
export async function v2WarehouseReceive(trackingNumber: string, warehouseCode: string) {
  return apiPost('/v2/warehouse/receive', { trackingNumber, warehouseCode })
}

export async function v2WarehouseTransfer(orderId: number, toWarehouseCode: string) {
  return apiPost('/v2/warehouse/transfer', { orderId, toWarehouseCode })
}

export async function v2AssignShipper(orderId: number, shipperId: number) {
  return apiPost('/v2/warehouse/assign-shipper', { orderId, shipperId })
}

export async function v2ShipperAccept(orderId: number) {
  return apiPost('/v2/shipper/accept', { orderId })
}

export async function v2ShipperComplete(orderId: number, success: boolean, note?: string) {
  return apiPost('/v2/shipper/complete', { orderId, success, note })
}

export async function v2ListOrders(params: { status?: string; warehouseCode?: string; position?: 'origin'|'destination'|'current' } = {}) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.warehouseCode) q.set('warehouseCode', params.warehouseCode)
  if (params.position) q.set('position', params.position)
  const qs = q.toString()
  return apiGet(`/v2/orders${qs ? `?${qs}` : ''}`)
}

export async function v2WarehouseOrders(warehouseCode: string, opts: { status?: string; position?: 'origin'|'destination'|'current' } = {}) {
  const q = new URLSearchParams()
  if (opts.status) q.set('status', opts.status)
  if (opts.position) q.set('position', opts.position)
  const qs = q.toString()
  return apiGet(`/v2/warehouse/${warehouseCode}/orders${qs ? `?${qs}` : ''}`)
}

export async function v2ShippersByWarehouse(warehouseCode: string) {
  return apiGet(`/v2/warehouse/${warehouseCode}/shippers`)
}

export async function v2OrderDetail(params: { id?: number | string; trackingNumber?: string }) {
  const q = new URLSearchParams()
  if (params.id !== undefined) q.set('id', String(params.id))
  if (params.trackingNumber) q.set('trackingNumber', params.trackingNumber)
  return apiGet(`/v2/orders/detail?${q.toString()}`)
}

export async function v2WarehouseOrdersEnriched(warehouseCode: string, opts: { status?: string; position?: 'origin'|'destination'|'current' } = {}) {
  const q = new URLSearchParams()
  if (opts.status) q.set('status', opts.status)
  if (opts.position) q.set('position', opts.position)
  const qs = q.toString()
  return apiGet(`/v2/warehouse/${warehouseCode}/orders/enriched${qs ? `?${qs}` : ''}`)
}

// Admin users (v1 endpoints)
export async function listUsers(role?: string) {
  const q = role ? `?role=${encodeURIComponent(role)}` : ''
  return apiGet(`/users${q}`)
}

// v2 order history
export async function v2OrderHistory(id: number | string) {
  return apiGet(`/v2/orders/${id}/history`)
}
