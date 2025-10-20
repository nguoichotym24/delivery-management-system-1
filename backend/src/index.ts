import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { config } from './config'
import { authOptional } from './middleware/auth'
import { authRouter } from './routes/auth'
import { usersRouter } from './routes/users'
import { ordersRouter } from './routes/orders'
import { warehouseRouter } from './routes/warehouse'
import { shipperRouter } from './routes/shipper'
import { adminRouter } from './routes/admin'
import { ordersV2Router } from './routes/v2/orders'
import { warehouseV2Router } from './routes/v2/warehouse'
import { shipperV2Router } from './routes/v2/shipper'
import { referenceRouter } from './routes/reference'

const app = express()
// Allow common dev origins to avoid CORS "Failed to fetch" during local testing
const allowedOrigins = new Set<string>([
  config.corsOrigin,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
])
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      if (allowedOrigins.has(origin)) return callback(null, true)
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  })
)
app.use(express.json({ limit: '2mb' }))
app.use(morgan('dev'))
app.use(authOptional)

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/warehouse', warehouseRouter)
app.use('/api/shipper', shipperRouter)
app.use('/api/admin', adminRouter)
app.use('/api/reference', referenceRouter)
// v2 normalized routes
app.use('/api/v2/orders', ordersV2Router)
app.use('/api/v2/warehouse', warehouseV2Router)
app.use('/api/v2/shipper', shipperV2Router)

app.use((_req, res) => res.status(404).json({ message: 'Not found' }))

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`)
})
