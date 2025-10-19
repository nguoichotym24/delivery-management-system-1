import { Router } from 'express'
import { authRequired } from '../middleware/auth'
import { allowRoles } from '../middleware/roles'
import { query, getOne } from '../db'

export const adminRouter = Router()

adminRouter.get('/stats', authRequired, allowRoles('admin'), async (req, res) => {
  // basic stats: counts per status, total revenue from commissions
  const [statusRows] = await query<any>('SELECT status, COUNT(*) as count FROM orders GROUP BY status')
  const [delivered] = await query<any>('SELECT SUM(shipping_fee) as shippingTotal FROM orders WHERE status="delivered"')
  const config = await getOne<any>('SELECT commission_percent FROM system_config WHERE id=1')
  const shippingTotal = Number(delivered[0]?.shippingTotal || 0)
  const commissionPercent = Number(config?.commission_percent || 25)
  const commission = (shippingTotal * commissionPercent) / 100
  res.json({
    ordersByStatus: statusRows,
    shippingTotal,
    commissionPercent,
    commission,
  })
})

