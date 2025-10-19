import { Router } from 'express'
import { getOne, query } from '../db'
import { authOptional, authRequired } from '../middleware/auth'
import { allowRoles } from '../middleware/roles'

export const ordersRouter = Router()

// public track by tracking number
ordersRouter.get('/track/:tn', authOptional, async (req, res) => {
  const { tn } = req.params
  const order = await getOne<any>('SELECT * FROM orders WHERE tracking_number=?', [tn])
  if (!order) return res.status(404).json({ message: 'Not found' })
  const details = await hydrateOrder(order)
  res.json(details)
})

// list orders with filters
ordersRouter.get('/', authRequired, async (req, res) => {
  const { status, dateFrom, dateTo, sellerId } = req.query as any
  const params: any[] = []
  let sql = 'SELECT * FROM orders WHERE 1=1'
  if (status) {
    sql += ' AND status = ?'
    params.push(status)
  }
  if (sellerId) {
    sql += ' AND seller_id = ?'
    params.push(Number(sellerId))
  }
  if (dateFrom) {
    sql += ' AND created_at >= ?'
    params.push(dateFrom)
  }
  if (dateTo) {
    sql += ' AND created_at <= ?'
    params.push(dateTo)
  }
  sql += ' ORDER BY created_at DESC LIMIT 200'
  const [rows] = await query<any>(sql, params)
  const result = await Promise.all(rows.map(hydrateOrder))
  res.json(result)
})

// get order by id
ordersRouter.get('/:id', authRequired, async (req, res) => {
  const id = Number(req.params.id)
  const order = await getOne<any>('SELECT * FROM orders WHERE id=?', [id])
  if (!order) return res.status(404).json({ message: 'Not found' })
  const details = await hydrateOrder(order)
  res.json(details)
})

// create order (seller)
ordersRouter.post('/', authRequired, allowRoles('seller', 'admin'), async (req, res) => {
  const body = req.body || {}
  const sellerId = req.user!.id
  const {
    customerId,
    customerName,
    customerPhone,
    customerAddress,
    items = [],
    totalAmount,
    shippingFee,
    notes,
  } = body

  const [result] = await query<any>(
    'INSERT INTO orders (uuid, order_code, tracking_number, customer_id, customer_name, customer_phone, customer_address, seller_id, warehouse_id, status, total_amount, shipping_fee, notes) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, "pending", ?, ?, ?)',
    [
      `ORD${Date.now()}`,
      `TRK${Date.now()}`,
      customerId || null,
      customerName,
      customerPhone,
      customerAddress,
      sellerId,
      req.user!.warehouseId || null,
      totalAmount || 0,
      shippingFee || 0,
      notes || null,
    ]
  )
  const orderId = (result as any).insertId as number
  for (const it of items) {
    await query('INSERT INTO order_items (order_id, name, quantity, price, image) VALUES (?,?,?,?,?)', [
      orderId,
      it.name,
      it.quantity,
      it.price,
      it.image || null,
    ])
  }
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    orderId,
    'pending',
    'Order created',
    req.user!.id,
  ])
  const created = await getOne<any>('SELECT * FROM orders WHERE id=?', [orderId])
  const details = await hydrateOrder(created!)
  res.status(201).json(details)
})

// update status
ordersRouter.put('/:id/status', authRequired, async (req, res) => {
  const id = Number(req.params.id)
  const { status, note } = req.body || {}
  if (!status) return res.status(400).json({ message: 'status required' })
  await query('UPDATE orders SET status=? WHERE id=?', [status, id])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    id,
    status,
    note || null,
    req.user!.id,
  ])
  const updated = await getOne<any>('SELECT * FROM orders WHERE id=?', [id])
  const details = await hydrateOrder(updated!)
  res.json(details)
})

// add media
ordersRouter.post('/:id/media', authRequired, async (req, res) => {
  const id = Number(req.params.id)
  const { type, url } = req.body || {}
  if (!type || !url) return res.status(400).json({ message: 'type and url required' })
  await query('INSERT INTO order_media (order_id, type, url) VALUES (?,?,?)', [id, type, url])
  const updated = await getOne<any>('SELECT * FROM orders WHERE id=?', [id])
  const details = await hydrateOrder(updated!)
  res.json(details)
})

async function hydrateOrder(order: any) {
  const [items] = await query<any>('SELECT id, name, quantity, price, image FROM order_items WHERE order_id=?', [order.id])
  const [media] = await query<any>('SELECT type, url, created_at FROM order_media WHERE order_id=?', [order.id])
  const [history] = await query<any>(
    'SELECT status, note, created_at as timestamp, u.name as updatedByName FROM order_status_history h JOIN users u ON u.id=h.updated_by WHERE order_id=? ORDER BY created_at ASC',
    [order.id]
  )
  const seller = await getOne<any>('SELECT name FROM users WHERE id=?', [order.seller_id])
  const shipper = order.shipper_id ? await getOne<any>('SELECT name FROM users WHERE id=?', [order.shipper_id]) : null
  return {
    id: String(order.id),
    trackingNumber: order.tracking_number,
    customerId: String(order.customer_id || ''),
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerAddress: order.customer_address,
    sellerId: String(order.seller_id),
    sellerName: seller?.name || '',
    shipperId: order.shipper_id ? String(order.shipper_id) : undefined,
    shipperName: shipper?.name || undefined,
    status: order.status,
    items: items.map((i: any) => ({ id: String(i.id), name: i.name, quantity: i.quantity, price: Number(i.price), image: i.image || undefined })),
    totalAmount: Number(order.total_amount),
    shippingFee: Number(order.shipping_fee),
    notes: order.notes || undefined,
    proofImages: media.filter((m: any) => m.type === 'image').map((m: any) => m.url),
    proofVideos: media.filter((m: any) => m.type === 'video').map((m: any) => m.url),
    statusHistory: history.map((h: any) => ({ status: h.status, timestamp: h.timestamp, note: h.note || undefined, updatedBy: h.updatedByName })),
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  }
}

