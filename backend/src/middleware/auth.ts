import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config'
import { JwtUser } from '../types'

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser
    }
  }
}

export function authOptional(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7)
    try {
      const payload = jwt.verify(token, config.jwtSecret) as JwtUser
      req.user = payload
    } catch (e) {
      // ignore invalid token for optional middleware
    }
  }
  next()
}

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  try {
    const token = header.slice(7)
    const payload = jwt.verify(token, config.jwtSecret) as JwtUser
    req.user = payload
    next()
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

