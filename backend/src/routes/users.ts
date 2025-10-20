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
    const params: any[] = []
    let sql = 'SELECT id, uuid, email, name, role, phone, address, created_at FROM users'
    if (role) {
      sql += ' WHERE role = ?'
      params.push(role)
    }
    sql += ' ORDER BY created_at DESC'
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
    await query(
      'INSERT INTO users (uuid, email, password_hash, name, role, phone, address) VALUES (UUID(),?,?,?,?,?,?)',
      [email, email, hash, name, role, phone || null, address || null]
    )
    res.status(201).json({ message: 'created' })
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
