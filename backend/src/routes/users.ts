import { Router } from 'express'
import { query, getOne } from '../db'
import { allowRoles } from '../middleware/roles'
import { authRequired } from '../middleware/auth'
import bcrypt from 'bcryptjs'

export const usersRouter = Router()

// list users (admin, optional role filter)
usersRouter.get('/', authRequired, allowRoles('admin'), async (req, res) => {
  const role = (req.query.role as string) || null
  const params: any[] = []
  let sql = 'SELECT id, uuid, email, name, role, phone, address, avatar, created_at FROM users'
  if (role) {
    sql += ' WHERE role = ?'
    params.push(role)
  }
  sql += ' ORDER BY created_at DESC'
  const [rows] = await query(sql, params)
  res.json(rows)
})

// create user (admin)
usersRouter.post('/', authRequired, allowRoles('admin'), async (req, res) => {
  const { email, password, name, role, phone, address, avatar, warehouseId } = req.body || {}
  if (!email || !password || !name || !role) return res.status(400).json({ message: 'missing fields' })
  const existing = await getOne<any>('SELECT id FROM users WHERE email=?', [email])
  if (existing) return res.status(409).json({ message: 'email already exists' })
  const hash = await bcrypt.hash(password, 10)
  await query(
    'INSERT INTO users (uuid, email, password_hash, name, role, phone, address, avatar, warehouse_id) VALUES (UUID(),?,?,?,?,?,?,?,?)',
    [email, email, hash, name, role, phone || null, address || null, avatar || null, warehouseId || null]
  )
  res.status(201).json({ message: 'created' })
})

// update user (admin)
usersRouter.put('/:id', authRequired, allowRoles('admin'), async (req, res) => {
  const id = Number(req.params.id)
  const { name, role, phone, address, avatar, warehouseId } = req.body || {}
  await query(
    'UPDATE users SET name=COALESCE(?,name), role=COALESCE(?,role), phone=COALESCE(?,phone), address=COALESCE(?,address), avatar=COALESCE(?,avatar), warehouse_id=COALESCE(?,warehouse_id) WHERE id=?',
    [name, role, phone, address, avatar, warehouseId, id]
  )
  res.json({ message: 'updated' })
})

// delete user (admin)
usersRouter.delete('/:id', authRequired, allowRoles('admin'), async (req, res) => {
  const id = Number(req.params.id)
  await query('DELETE FROM users WHERE id=?', [id])
  res.json({ message: 'deleted' })
})

