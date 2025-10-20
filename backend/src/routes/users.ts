import { Router } from 'express'
import { query, getOne } from '../db'
import { allowRoles } from '../middleware/roles'
import { authRequired } from '../middleware/auth'
import bcrypt from 'bcryptjs'

export const usersRouter = Router()

// list users (admin, optional role filter)
usersRouter.get('/', authRequired, allowRoles('admin'), async (req, res) => {
  try {
    const role = (req.query.role as string) || null
    const provinceId = req.query.provinceId ? Number(req.query.provinceId) : null
    const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : null
    const whereParts: string[] = []
    const params: any[] = []

    if (role) {
      whereParts.push('u.role = ?')
      params.push(role)
    }
    if (provinceId) {
      whereParts.push('(s.province_id = ? OR c.province_id = ?)')
      params.push(provinceId, provinceId)
    }
    if (warehouseId) {
      whereParts.push('(ws.warehouse_id = ? OR sh.home_warehouse_id = ?)')
      params.push(warehouseId, warehouseId)
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : ''
    const sql = `
      SELECT u.id, u.uuid, u.email, u.name, u.role, u.phone, u.address, u.created_at,
             s.province_id AS seller_province_id,
             c.province_id AS customer_province_id,
             ws.warehouse_id AS staff_warehouse_id,
             sh.home_warehouse_id AS shipper_home_warehouse_id
      FROM users u
      LEFT JOIN sellers s ON s.user_id = u.id
      LEFT JOIN customers c ON c.user_id = u.id
      LEFT JOIN warehouse_staff ws ON ws.user_id = u.id
      LEFT JOIN shippers sh ON sh.user_id = u.id
      ${whereSql}
      ORDER BY u.created_at DESC
    `
    const [rows] = await query(sql, params)
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})

// create user (admin)
usersRouter.post('/', authRequired, allowRoles('admin'), async (req, res) => {
  try {
    const { email, password, name, role, phone, address } = req.body || {}
    if (!email || !password || !name || !role) return res.status(400).json({ message: 'missing fields' })
    const existing = await getOne<any>('SELECT id FROM users WHERE email=?', [email])
    if (existing) return res.status(409).json({ message: 'email already exists' })
    const hash = await bcrypt.hash(password, 10)
    const [ins] = await query(
      'INSERT INTO users (uuid, email, password_hash, name, role, phone, address) VALUES (UUID(),?,?,?,?,?,?)',
      [email, email, hash, name, role, phone || null, address || null]
    )
    const userId = (ins as any).insertId as number

    // Optional role-specific upserts for schema v2
    const {
      // warehouse staff
      warehouseId,
      position,
      // shipper
      homeWarehouseId,
      active,
      // seller/customer
      storeName,
      provinceId,
    } = req.body || {}

    if (role === 'warehouse' && warehouseId) {
      await query(
        'INSERT INTO warehouse_staff (user_id, warehouse_id, position) VALUES (?,?,?) ON DUPLICATE KEY UPDATE warehouse_id=VALUES(warehouse_id), position=VALUES(position)',
        [userId, Number(warehouseId), position || null]
      )
    }
    if (role === 'shipper' && homeWarehouseId) {
      await query(
        'INSERT INTO shippers (user_id, home_warehouse_id, active) VALUES (?,?,?) ON DUPLICATE KEY UPDATE home_warehouse_id=VALUES(home_warehouse_id), active=VALUES(active)',
        [userId, Number(homeWarehouseId), active ? 1 : 1]
      )
    }
    if (role === 'seller' && provinceId) {
      await query(
        'INSERT INTO sellers (user_id, store_name, province_id) VALUES (?,?,?) ON DUPLICATE KEY UPDATE store_name=VALUES(store_name), province_id=VALUES(province_id)',
        [userId, storeName || null, Number(provinceId)]
      )
    }
    if (role === 'customer' && provinceId) {
      await query(
        'INSERT INTO customers (user_id, province_id) VALUES (?,?) ON DUPLICATE KEY UPDATE province_id=VALUES(province_id)',
        [userId, Number(provinceId)]
      )
    }

    res.status(201).json({ message: 'created', id: userId })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})

// update user (admin)
usersRouter.put('/:id', authRequired, allowRoles('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { name, role, phone, address } = req.body || {}
    await query(
      'UPDATE users SET name=COALESCE(?,name), role=COALESCE(?,role), phone=COALESCE(?,phone), address=COALESCE(?,address) WHERE id=?',
      [name, role, phone, address, id]
    )

    // Clean existing role-specific rows (safe no-op if none)
    if (role) {
      await query('DELETE FROM warehouse_staff WHERE user_id=?', [id])
      await query('DELETE FROM shippers WHERE user_id=?', [id])
      await query('DELETE FROM sellers WHERE user_id=?', [id])
      await query('DELETE FROM customers WHERE user_id=?', [id])

      const {
        warehouseId,
        position,
        homeWarehouseId,
        active,
        storeName,
        provinceId,
      } = req.body || {}

      if (role === 'warehouse' && warehouseId) {
        await query(
          'INSERT INTO warehouse_staff (user_id, warehouse_id, position) VALUES (?,?,?)',
          [id, Number(warehouseId), position || null]
        )
      }
      if (role === 'shipper' && homeWarehouseId) {
        await query(
          'INSERT INTO shippers (user_id, home_warehouse_id, active) VALUES (?,?,?)',
          [id, Number(homeWarehouseId), active ? 1 : 1]
        )
      }
      if (role === 'seller' && provinceId) {
        await query(
          'INSERT INTO sellers (user_id, store_name, province_id) VALUES (?,?,?)',
          [id, storeName || null, Number(provinceId)]
        )
      }
      if (role === 'customer' && provinceId) {
        await query(
          'INSERT INTO customers (user_id, province_id) VALUES (?,?)',
          [id, Number(provinceId)]
        )
      }
    }

    res.json({ message: 'updated' })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})

// delete user (admin)
usersRouter.delete('/:id', authRequired, allowRoles('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    await query('DELETE FROM users WHERE id=?', [id])
    res.json({ message: 'deleted' })
  } catch (e: any) {
    res.status(500).json({ message: e?.message || 'error' })
  }
})
