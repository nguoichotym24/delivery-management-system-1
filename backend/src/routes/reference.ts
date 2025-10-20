import { Router } from 'express'
import { query } from '../db'
import { authRequired } from '../middleware/auth'
import { allowRoles } from '../middleware/roles'

export const referenceRouter = Router()

// List warehouses (id, code, name)
referenceRouter.get('/warehouses', authRequired, allowRoles('admin', 'warehouse', 'seller', 'shipper'), async (_req, res) => {
  try {
    const [rows] = await query<any>('SELECT id, code, name FROM warehouses ORDER BY name ASC')
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})

// List provinces (id, code, name)
referenceRouter.get('/provinces', authRequired, allowRoles('admin', 'warehouse', 'seller', 'shipper'), async (_req, res) => {
  try {
    const [rows] = await query<any>('SELECT id, code, name FROM provinces ORDER BY name ASC')
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})

