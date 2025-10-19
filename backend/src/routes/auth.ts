import { Router } from 'express'
import { getOne } from '../db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from '../config'
import { JwtUser } from '../types'

export const authRouter = Router()

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ message: 'email and password required' })
  // Compatible with schema v2 (and v1 fallback: warehouse_id may be NULL)
  const user = await getOne<any>(
    `SELECT u.id, u.uuid, u.email, u.password_hash, u.name, u.role,
            COALESCE(ws.warehouse_id, sh.home_warehouse_id, NULL) AS warehouse_id
     FROM users u
     LEFT JOIN warehouse_staff ws ON ws.user_id = u.id
     LEFT JOIN shippers sh ON sh.user_id = u.id
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  )
  if (!user) return res.status(401).json({ message: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' })

  const payload: JwtUser = {
    id: user.id,
    uuid: user.uuid,
    name: user.name,
    email: user.email,
    role: user.role,
    warehouseId: user.warehouse_id,
  }
  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' })
  res.json({ token, user: payload })
})
