// Simple API client for backend integration
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api-backend'

async function doFetch(path: string, init?: RequestInit) {
  try {
    return await fetch(`${API_BASE}${path}`, init)
  } catch (err) {
    // Dev fallback: if proxy rewrite not active, try absolute backend URL
    if (API_BASE === '/api-backend') {
      try {
        return await fetch(`http://localhost:4000/api${path}`, init)
      } catch {
        // last resort try 127.0.0.1 (some environments treat localhost differently)
        return await fetch(`http://127.0.0.1:4000/api${path}`, init)
      }
    }
    throw err
  }
}

function authHeaders() {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await doFetch(path, { headers: { ...authHeaders() }, cache: 'no-store' })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await doFetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiPut<T>(path: string, body: any): Promise<T> {
  const res = await doFetch(path, {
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

export async function v2ListOrders(params: { status?: string; warehouseCode?: string; position?: 'origin'|'destination'|'current'; sellerId?: string | number } = {}) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.warehouseCode) q.set('warehouseCode', params.warehouseCode)
  if (params.position) q.set('position', params.position)
  if (params.sellerId !== undefined) q.set('sellerId', String(params.sellerId))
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
export async function listUsers(params: { role?: string; provinceId?: number | string; warehouseId?: number | string } = {}) {
  const q = new URLSearchParams()
  if (params.role) q.set('role', params.role)
  if (params.provinceId !== undefined && params.provinceId !== null && String(params.provinceId) !== '') q.set('provinceId', String(params.provinceId))
  if (params.warehouseId !== undefined && params.warehouseId !== null && String(params.warehouseId) !== '') q.set('warehouseId', String(params.warehouseId))
  const qs = q.toString()
  return apiGet(`/users${qs ? `?${qs}` : ''}`)
}

// v2 order history
export async function v2OrderHistory(id: number | string) {
  return apiGet(`/v2/orders/${id}/history`)
}

// Admin user mutations
export async function adminCreateUser(data: {
  name: string
  email: string
  password: string
  role: string
  phone?: string
  address?: string
  // role-specific (schema v2)
  warehouseId?: number
  position?: string
  homeWarehouseId?: number
  active?: boolean
  storeName?: string
  provinceId?: number
}) {
  return apiPost('/users', data)
}

// Seller ready
export async function v2SellerReady(id: number | string) {
  return apiPut(`/v2/orders/${id}/seller-ready`, {})
}

export async function adminUpdateUser(
  id: string | number,
  data: Partial<{
    name: string
    role: string
    phone?: string
    address?: string
    // role-specific (schema v2)
    warehouseId?: number
    position?: string
    homeWarehouseId?: number
    active?: boolean
    storeName?: string
    provinceId?: number
  }>
) {
  return apiPut(`/users/${id}`, data)
}

export async function adminDeleteUser(id: string | number) {
  const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE', headers: { ...authHeaders() } })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// Seller enriched list
export async function v2SellerOrdersEnriched(params: { sellerId?: string | number; status?: string } = {}) {
  const q = new URLSearchParams()
  if (params.sellerId !== undefined) q.set('sellerId', String(params.sellerId))
  if (params.status) q.set('status', params.status)
  const qs = q.toString()
  return apiGet(`/v2/orders/seller${qs ? `?${qs}` : ''}`)
}

// Reference data
export async function listWarehousesRef() {
  return apiGet('/reference/warehouses')
}
export async function listProvincesRef() {
  return apiGet('/reference/provinces')
}
