import { Router } from 'express'
import { authRequired } from '../../middleware/auth'
import { allowRoles } from '../../middleware/roles'
import { getOne, query } from '../../db'

export const ordersV2Router = Router()

// Helper: find warehouse by province via coverage
async function findWarehouseIdByProvinceCode(code: string): Promise<number | null> {
  const wh = await getOne<any>(
    `SELECT w.id FROM warehouses w
     JOIN provinces p ON p.id = w.province_id
     JOIN warehouse_coverage wc ON wc.warehouse_id = w.id AND wc.province_id = p.id
     WHERE p.code = ?
     LIMIT 1`,
    [code]
  )
  return wh?.id ?? null
}

// List orders with filters: status, warehouseCode, position(origin|destination|current)
ordersV2Router.get('/', authRequired, async (req, res) => {
  try {
    const { status, warehouseCode, position, sellerId } = req.query as any
    const params: any[] = []
    let sql = 'SELECT o.* FROM orders o'

    // warehouse filter
    if (warehouseCode) {
      // resolve warehouse id
      const wh = await getOne<any>('SELECT id FROM warehouses WHERE code=?', [warehouseCode])
      if (!wh) return res.status(404).json({ message: 'warehouse not found' })
      const pos = (position || 'current') as string
      if (pos === 'origin') {
        sql += ' WHERE o.origin_warehouse_id = ?'
      } else if (pos === 'destination') {
        sql += ' WHERE o.destination_warehouse_id = ?'
      } else {
        sql += ' WHERE o.current_warehouse_id = ?'
      }
      params.push(wh.id)
      if (status) {
        sql += ' AND o.status = ?'
        params.push(status)
      }
    } else {
      if (status) {
        sql += ' WHERE o.status = ?'
        params.push(status)
      }
      if (sellerId) {
        sql += params.length ? ' AND o.seller_id = ?' : ' WHERE o.seller_id = ?'
        params.push(Number(sellerId))
      }
    }

    sql += ' ORDER BY o.created_at DESC LIMIT 200'
    const [rows] = await query<any>(sql, params)
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Seller enriched list
ordersV2Router.get('/seller', authRequired, allowRoles('seller', 'admin'), async (req, res) => {
  try {
    const sellerId = Number((req.query.sellerId as any) || req.user!.id)
    const { status } = req.query as any
    const params: any[] = [sellerId]
    let where = 'WHERE o.seller_id = ?'
    if (status) {
      where += ' AND o.status = ?'
      params.push(status)
    }
    const sql = `
      SELECT o.id, o.tracking_number, o.status, o.total_amount, o.created_at,
             cu.name AS customer_name,
             (SELECT oi.name FROM order_items oi WHERE oi.order_id = o.id ORDER BY oi.id ASC LIMIT 1) AS product_name
      FROM orders o
      JOIN users cu ON cu.id = o.customer_id
      ${where}
      ORDER BY o.created_at DESC
      LIMIT 200
    `
    const [rows] = await query<any>(sql, params)
    const result = rows.map((r: any) => ({
      id: String(r.id),
      trackingNumber: r.tracking_number,
      status: r.status,
      productName: r.product_name || '',
      customerName: r.customer_name || '',
      productValue: Number(r.total_amount || 0),
      createdAt: r.created_at,
    }))
    res.json(result)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Get detailed order info with first item and customer info
// Query: ?id=123 OR ?trackingNumber=TRK2001
ordersV2Router.get('/detail', authRequired, async (req, res) => {
  try {
    const { id, trackingNumber } = req.query as any
    if (!id && !trackingNumber) return res.status(400).json({ message: 'id or trackingNumber required' })

    let order: any = null
    if (id) {
      order = await getOne<any>(
        `SELECT o.*, cu.name AS customer_name, cu.phone AS customer_phone, cu.address AS customer_address,
                su.name AS seller_name
         FROM orders o
         JOIN users cu ON cu.id = o.customer_id
         JOIN users su ON su.id = o.seller_id
         WHERE o.id = ? LIMIT 1`,
        [Number(id)]
      )
    } else {
      order = await getOne<any>(
        `SELECT o.*, cu.name AS customer_name, cu.phone AS customer_phone, cu.address AS customer_address,
                su.name AS seller_name
         FROM orders o
         JOIN users cu ON cu.id = o.customer_id
         JOIN users su ON su.id = o.seller_id
         WHERE o.tracking_number = ? LIMIT 1`,
        [trackingNumber]
      )
    }
    if (!order) return res.status(404).json({ message: 'Order not found' })

    const firstItem = await getOne<any>('SELECT name, quantity, price FROM order_items WHERE order_id=? ORDER BY id ASC LIMIT 1', [order.id])

    res.json({
      id: order.id,
      trackingNumber: order.tracking_number,
      status: order.status,
      totalAmount: Number(order.total_amount),
      shippingFee: Number(order.shipping_fee),
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      customerAddress: order.customer_address,
      sellerName: order.seller_name,
      productName: firstItem?.name || null,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    })
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Order status history
ordersV2Router.get('/:id/history', authRequired, async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!id) return res.status(400).json({ message: 'invalid id' })
    const [rows] = await query<any>(
      `SELECT h.status, h.note, h.created_at as timestamp, u.name as updatedBy
       FROM order_status_history h
       LEFT JOIN users u ON u.id = h.updated_by
       WHERE h.order_id = ?
       ORDER BY h.created_at ASC`,
      [id]
    )
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Seller marks order ready at store
ordersV2Router.put('/:id/seller-ready', authRequired, allowRoles('seller', 'admin'), async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!id) return res.status(400).json({ message: 'invalid id' })
    // update status to seller_ready
    await query('UPDATE orders SET status="seller_ready" WHERE id=?', [id])
    await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
      id,
      'seller_ready',
      'Seller prepared the package',
      req.user!.id,
    ])
    const updated = await getOne<any>('SELECT id, tracking_number, status, updated_at FROM orders WHERE id=?', [id])
    res.json(updated)
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})

// Create order with origin/destination warehouses resolved from seller/customer provinces
// Body: { customerId, items:[{name,quantity,price,image}], totalAmount, shippingFee, notes }
ordersV2Router.post('/', authRequired, allowRoles('seller','admin'), async (req, res) => {
  try {
    const sellerId = req.user!.id
    const { customerId, items = [], totalAmount = 0, shippingFee = 0, notes } = req.body || {}
    if (!customerId) return res.status(400).json({ message: 'customerId required' })

    // get seller & customer province codes
    const seller = await getOne<any>(
      `SELECT s.province_id, p.code as province_code FROM sellers s JOIN provinces p ON p.id=s.province_id WHERE s.user_id=?`,
      [sellerId]
    )
    const customer = await getOne<any>(
      `SELECT c.province_id, p.code as province_code FROM customers c JOIN provinces p ON p.id=c.province_id WHERE c.user_id=?`,
      [customerId]
    )
    if (!seller || !customer) return res.status(400).json({ message: 'seller/customer province not set' })

    const originId = await findWarehouseIdByProvinceCode(seller.province_code)
    const destId = await findWarehouseIdByProvinceCode(customer.province_code)
    if (!originId || !destId) return res.status(400).json({ message: 'warehouse coverage not found' })

    const orderCode = `ORD${Date.now()}`
    const tracking = `TRK${Date.now()}`
    const [ins] = await query<any>(
      `INSERT INTO orders (uuid, order_code, tracking_number, seller_id, customer_id,
        origin_warehouse_id, destination_warehouse_id, current_warehouse_id,
        status, total_amount, shipping_fee, notes)
       VALUES (UUID(),?,?,?,?,?,?,NULL,'created',?,?,?)`,
      [orderCode, orderCode, tracking, sellerId, customerId, originId, destId, totalAmount, shippingFee, notes || null]
    )
    const orderId = (ins as any).insertId as number
    for (const it of items) {
      await query('INSERT INTO order_items (order_id, name, quantity, price, image) VALUES (?,?,?,?,?)', [
        orderId,
        it.name,
        it.quantity,
        it.price,
        it.image || null,
      ])
    }
    await query('INSERT INTO order_status_history (order_id, status, note, updated_by) VALUES (?,?,?,?)', [
      orderId,
      'created',
      'Order created',
      sellerId,
    ])
    const created = await getOne<any>('SELECT * FROM orders WHERE id=?', [orderId])
    res.status(201).json({ id: orderId, order: created })
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'error' })
  }
})
