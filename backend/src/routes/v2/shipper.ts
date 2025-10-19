import { Router } from 'express'
import { authRequired } from '../../middleware/auth'
import { allowRoles } from '../../middleware/roles'
import { getOne, query } from '../../db'

export const shipperV2Router = Router()

// Shipper accepts assignment -> order out_for_delivery
// Body: { orderId }
shipperV2Router.post('/accept', authRequired, allowRoles('shipper','admin'), async (req, res) => {
  const { orderId } = req.body || {}
  if (!orderId) return res.status(400).json({ message: 'orderId required' })
  const assignment = await getOne<any>(
    'SELECT * FROM shipper_assignments WHERE order_id=? AND shipper_id=? ORDER BY id DESC LIMIT 1',
    [orderId, req.user!.id]
  )
  if (!assignment) return res.status(404).json({ message: 'assignment not found' })
  await query('UPDATE shipper_assignments SET status="accepted", accepted_at=NOW() WHERE id=?', [assignment.id])
  await query('UPDATE orders SET status="out_for_delivery" WHERE id=?', [orderId])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    orderId,
    'out_for_delivery',
    'Shipper accepted',
    req.user!.id,
  ])
  res.json({ message: 'accepted' })
})

// Shipper completes or fails delivery
// Body: { orderId, success, note }
shipperV2Router.post('/complete', authRequired, allowRoles('shipper','admin'), async (req, res) => {
  const { orderId, success, note } = req.body || {}
  if (!orderId || typeof success === 'undefined') return res.status(400).json({ message: 'orderId and success required' })
  const assignment = await getOne<any>(
    'SELECT * FROM shipper_assignments WHERE order_id=? AND shipper_id=? ORDER BY id DESC LIMIT 1',
    [orderId, req.user!.id]
  )
  if (!assignment) return res.status(404).json({ message: 'assignment not found' })

  const newStatus = success ? 'delivered' : 'delivery_failed'
  const asgStatus = success ? 'completed' : 'failed'
  await query('UPDATE shipper_assignments SET status=?, completed_at=NOW() WHERE id=?', [asgStatus, assignment.id])
  await query('UPDATE orders SET status=? WHERE id=?', [newStatus, orderId])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    orderId,
    newStatus,
    note || (success ? 'Delivered' : 'Failed'),
    req.user!.id,
  ])
  res.json({ message: 'updated', status: newStatus })
})

