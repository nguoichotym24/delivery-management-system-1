import 'dotenv/config'

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  db: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306', 10),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'delivery_db',
  },
  jwtSecret: process.env.JWT_SECRET || 'devsecret',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  commissionPercent: parseInt(process.env.SYSTEM_COMMISSION_PERCENT || '25', 10),
}

