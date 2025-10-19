import { Router } from 'express'
import { authRequired } from '../middleware/auth'
import { allowRoles } from '../middleware/roles'
import { query } from '../db'
import { config } from '../config'

export const shipperRouter = Router()

// list orders for shipper
shipperRouter.get('/orders', authRequired, allowRoles('shipper', 'admin'), async (req, res) => {
  const { status } = req.query as any
  const params: any[] = [req.user!.id]
  let sql = 'SELECT * FROM orders WHERE shipper_id=?'
  if (status) {
    sql += ' AND status = ?'
    params.push(status)
  }
  sql += ' ORDER BY created_at DESC LIMIT 200'
  const [rows] = await query<any>(sql, params)
  res.json(rows)
})

// shipper update status
shipperRouter.post('/orders/:id/status', authRequired, allowRoles('shipper', 'admin'), async (req, res) => {
  const id = Number(req.params.id)
  const { status, note } = req.body || {}
  if (!status) return res.status(400).json({ message: 'status required' })
  await query('UPDATE orders SET status=? WHERE id=? AND shipper_id=?', [status, id, req.user!.id])
  await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
    id,
    status,
    note || null,
    req.user!.id,
  ])
  res.json({ message: 'updated' })
})

// earnings summary
shipperRouter.get('/stats', authRequired, allowRoles('shipper', 'admin'), async (req, res) => {
  const { from, to } = req.query as any
  const params: any[] = [req.user!.id]
  let sql = 'SELECT total_amount, shipping_fee FROM orders WHERE shipper_id=? AND status = "delivered"'
  if (from) { sql += ' AND updated_at >= ?'; params.push(from) }
  if (to) { sql += ' AND updated_at <= ?'; params.push(to) }
  const [rows] = await query<any>(sql, params)
  const shippingTotal = rows.reduce((s: number, r: any) => s + Number(r.shipping_fee), 0)
  const commission = (shippingTotal * config.commissionPercent) / 100
  const shipperShare = shippingTotal - commission
  res.json({
    shippingTotal,
    systemCommissionPercent: config.commissionPercent,
    systemCommission: commission,
    shipperNet: shipperShare,
    deliveredCount: rows.length,
  })
})

