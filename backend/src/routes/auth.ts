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
  const user = await getOne<any>(
    'SELECT id, uuid, email, password_hash, name, role, warehouse_id FROM users WHERE email = ? LIMIT 1',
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

