import { Router } from 'express'
import { authRequired } from '../../middleware/auth'
import { allowRoles } from '../../middleware/roles'
import { getOne, query } from '../../db'

export const warehouseV2Router = Router()

// Helper to get warehouse by code
async function getWarehouseByCode(code: string) {
  return getOne<any>('SELECT * FROM warehouses WHERE code=?', [code])
}

// List orders by warehouse with optional status and position(origin|destination|current)
warehouseV2Router.get('/:code/orders', authRequired, allowRoles('warehouse','admin','seller','shipper'), async (req, res) => {
  try {
    const { code } = req.params
    const { status, position } = req.query as any
    const wh = await getWarehouseByCode(code)
    if (!wh) return res.status(404).json({ message: 'warehouse not found' })
    const params: any[] = [wh.id]
    let sqlBase = 'SELECT o.* FROM orders o'
    const pos = (position || 'current') as string
    if (pos === 'origin') {
      sqlBase += ' WHERE o.origin_warehouse_id = ?'
    } else if (pos === 'destination') {
      sqlBase += ' WHERE o.destination_warehouse_id = ?'
    } else {
      sqlBase += ' WHERE o.current_warehouse_id = ?'
    }
    if (status) {
      sqlBase += ' AND o.status = ?'
      params.push(status)
    }
    sqlBase += ' ORDER BY o.created_at DESC LIMIT 200'
    const [rows] = await query<any>(sqlBase, params)
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Enriched orders (joins first item + customer for address)
warehouseV2Router.get('/:code/orders/enriched', authRequired, allowRoles('warehouse','admin','seller','shipper'), async (req, res) => {
  try {
    const { code } = req.params
    const { status, position } = req.query as any
    const wh = await getWarehouseByCode(code)
    if (!wh) return res.status(404).json({ message: 'warehouse not found' })

    const pos = (position || 'current') as string
    const whereParts: string[] = []
    const params: any[] = []

    if (pos === 'origin') {
      whereParts.push('o.origin_warehouse_id = ?')
      params.push(wh.id)
    } else if (pos === 'destination') {
      whereParts.push('o.destination_warehouse_id = ?')
      params.push(wh.id)
    } else {
      whereParts.push('o.current_warehouse_id = ?')
      params.push(wh.id)
    }
    if (status) {
      whereParts.push('o.status = ?')
      params.push(status)
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : ''
    const sql = `
      SELECT o.id, o.tracking_number, o.status, o.total_amount, o.shipping_fee, o.created_at,
             cu.name AS customer_name, cu.phone AS customer_phone, cu.address AS customer_address,
             (SELECT oi.name FROM order_items oi WHERE oi.order_id = o.id ORDER BY oi.id ASC LIMIT 1) AS product_name
      FROM orders o
      JOIN users cu ON cu.id = o.customer_id
      ${whereSql}
      ORDER BY o.created_at DESC
      LIMIT 200
    `
    const [rows] = await query<any>(sql, params)
    const result = rows.map((r: any) => ({
      id: r.id,
      trackingNumber: r.tracking_number,
      status: r.status,
      totalAmount: Number(r.total_amount),
      shippingFee: Number(r.shipping_fee),
      customerName: r.customer_name,
      customerPhone: r.customer_phone,
      customerAddress: r.customer_address,
      productName: r.product_name || null,
      createdAt: r.created_at,
    }))
    res.json(result)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// List shippers by destination warehouse (home_warehouse_id == this warehouse)
warehouseV2Router.get('/:code/shippers', authRequired, allowRoles('warehouse','admin','seller'), async (req, res) => {
  try {
    const { code } = req.params
    const wh = await getWarehouseByCode(code)
    if (!wh) return res.status(404).json({ message: 'warehouse not found' })
    const [rows] = await query<any>(
      `SELECT u.id, u.name, u.phone
       FROM shippers s
       JOIN users u ON u.id = s.user_id
       WHERE s.home_warehouse_id = ? AND s.active = 1
       ORDER BY u.name ASC`,
      [wh.id]
    )
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Receive order at a warehouse
// Body: { trackingNumber, warehouseCode }
warehouseV2Router.post('/receive', authRequired, allowRoles('warehouse','admin'), async (req, res) => {
  const { trackingNumber, warehouseCode } = req.body || {}
  if (!trackingNumber || !warehouseCode) return res.status(400).json({ message: 'trackingNumber and warehouseCode required' })
  const wh = await getWarehouseByCode(warehouseCode)
  if (!wh) return res.status(404).json({ message: 'warehouse not found' })
  const order = await getOne<any>('SELECT * FROM orders WHERE tracking_number=?', [trackingNumber])
  if (!order) return res.status(404).json({ message: 'order not found' })

  let newStatus: string = order.status
  if (order.origin_warehouse_id === wh.id) {
    newStatus = 'arrived_origin_wh'
  } else if (order.destination_warehouse_id === wh.id) {
    newStatus = 'arrived_dest_wh'
  }
  await query('UPDATE orders SET current_warehouse_id=?, status=? WHERE id=?', [wh.id, newStatus, order.id])
  // Close any in_transit transfer heading to this warehouse
  await query(
    'UPDATE order_transfers SET status="arrived", arrived_at=NOW() WHERE order_id=? AND to_warehouse_id=? AND status="in_transit"',
    [order.id, wh.id]
  )
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    order.id,
    newStatus,
    'Warehouse received',
    req.user!.id,
  ])
  res.json({ message: 'received', status: newStatus })
})

// Create a transfer leg between warehouses and mark in transit
// Body: { orderId, toWarehouseCode }
warehouseV2Router.post('/transfer', authRequired, allowRoles('warehouse','admin'), async (req, res) => {
  const { orderId, toWarehouseCode } = req.body || {}
  if (!orderId || !toWarehouseCode) return res.status(400).json({ message: 'orderId and toWarehouseCode required' })
  const order = await getOne<any>('SELECT * FROM orders WHERE id=?', [orderId])
  if (!order) return res.status(404).json({ message: 'order not found' })
  const toWh = await getWarehouseByCode(toWarehouseCode)
  if (!toWh) return res.status(404).json({ message: 'to warehouse not found' })
  const fromId = order.current_warehouse_id

  await query(
    'INSERT INTO order_transfers (order_id, from_warehouse_id, to_warehouse_id, status, departed_at) VALUES (?,?,?,?,NOW())',
    [order.id, fromId || null, toWh.id, 'in_transit']
  )

  // Decide status to_dest_wh when moving toward destination
  const movingToDest = order.destination_warehouse_id === toWh.id
  const newStatus = movingToDest ? 'to_dest_wh' : 'to_origin_wh'
  await query('UPDATE orders SET current_warehouse_id=NULL, status=? WHERE id=?', [newStatus, order.id])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    order.id,
    newStatus,
    `Transfer to ${toWarehouseCode}`,
    req.user!.id,
  ])
  res.json({ message: 'transfer started', status: newStatus })
})

// Assign shipper at destination warehouse
// Body: { orderId, shipperId }
warehouseV2Router.post('/assign-shipper', authRequired, allowRoles('warehouse','admin'), async (req, res) => {
  const { orderId, shipperId } = req.body || {}
  if (!orderId || !shipperId) return res.status(400).json({ message: 'orderId and shipperId required' })
  const order = await getOne<any>('SELECT * FROM orders WHERE id=?', [orderId])
  if (!order) return res.status(404).json({ message: 'order not found' })
  // expected to be at destination warehouse
  await query('INSERT INTO shipper_assignments (order_id, warehouse_id, shipper_id, status) VALUES (?,?,?,?)', [
    order.id,
    order.destination_warehouse_id,
    shipperId,
    'assigned',
  ])
  await query('UPDATE orders SET shipper_id=?, status=? WHERE id=?', [shipperId, 'assigned_shipper', order.id])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    order.id,
    'assigned_shipper',
    'Assigned to shipper',
    req.user!.id,
  ])
  res.json({ message: 'shipper assigned' })
})
