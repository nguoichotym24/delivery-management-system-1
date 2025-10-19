import { Router } from 'express'
import { authRequired } from '../middleware/auth'
import { allowRoles } from '../middleware/roles'
import { getOne, query } from '../db'

export const warehouseRouter = Router()

// Receive by tracking number
warehouseRouter.post('/receive', authRequired, allowRoles('warehouse', 'admin'), async (req, res) => {
  const { trackingNumber } = req.body || {}
  if (!trackingNumber) return res.status(400).json({ message: 'trackingNumber required' })
  const order = await getOne<any>('SELECT * FROM orders WHERE tracking_number=?', [trackingNumber])
  if (!order) return res.status(404).json({ message: 'Order not found' })
  await query('UPDATE orders SET status="warehouse_received", warehouse_id=? WHERE id=?', [req.user!.warehouseId || order.warehouse_id, order.id])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    order.id,
    'warehouse_received',
    'Received at warehouse',
    req.user!.id,
  ])
  const updated = await getOne<any>('SELECT * FROM orders WHERE id=?', [order.id])
  res.json(updated)
})

// Assign shipper
warehouseRouter.post('/assign-shipper', authRequired, allowRoles('warehouse', 'admin'), async (req, res) => {
  const { orderId, shipperId } = req.body || {}
  if (!orderId || !shipperId) return res.status(400).json({ message: 'orderId and shipperId required' })
  await query('UPDATE orders SET shipper_id=?, status="assigned_shipper" WHERE id=?', [shipperId, orderId])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    orderId,
    'assigned_shipper',
    'Assigned to shipper',
    req.user!.id,
  ])
  const updated = await getOne<any>('SELECT * FROM orders WHERE id=?', [orderId])
  res.json(updated)
})

