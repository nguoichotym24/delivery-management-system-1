-- Minimal seed for demo

-- Users
INSERT INTO users (uuid, email, password_hash, name, role, phone, address)
VALUES 
  (UUID(), 'alice.customer@example.com', '$2a$10$hcXhQ4Ss06.KsDP/qDOWz.pmde/vQ571x6m6tjz6ButsDDsbDbDN6', 'Alice Customer', 'customer', '0901000001', '123 Main St'),
  (UUID(), 'bob.seller@example.com', '$2a$10$MbLQsQzhllsQ94uaun.L5.Hga6r.O/myHO5YhKE6/spiDbtlMxHES', 'Bob Seller', 'seller', '0902000002', '45 Market Ave'),
  (UUID(), 'charlie.shipper@example.com', '$2a$10$ClK1yH7taxzO/HBEE/CPyueA8aUZ88AvXEuUunZdVOMb0ZIM6kU7m', 'Charlie Shipper', 'shipper', '0903000003', 'Shipper Yard'),
  (UUID(), 'wh.manager@example.com', '$2a$10$xgzmhCthbt5iZVr6vl2uQ.1b5HbJrTvYYApznTd4IXc0N0QmMKN8a', 'Wendy Hub', 'warehouse', '0904000004', 'Hub HQ'),
  (UUID(), 'admin@example.com', '$2a$10$MZPxLaXQPXZMIHOA.vFTB.H7ZQJ9L8snUBWG8QNK/dxhc4zeEDIeO', 'Admin', 'admin', '0905000005', 'Admin HQ');

-- Warehouse
INSERT INTO warehouses (name, address)
VALUES ('Central Hub', '99 Logistics Park');

-- Link warehouse to manager
UPDATE users SET warehouse_id = (SELECT id FROM warehouses LIMIT 1) WHERE role='warehouse' LIMIT 1;

-- Orders sample
INSERT INTO orders (
  uuid, order_code, tracking_number, customer_id, customer_name, customer_phone, customer_address,
  seller_id, shipper_id, warehouse_id, status, total_amount, shipping_fee, notes
) VALUES (
  UUID(), 'ORD1001', 'TRK1001',
  (SELECT id FROM users WHERE role='customer' LIMIT 1), 'Alice Customer', '0901000001', '123 Main St',
  (SELECT id FROM users WHERE role='seller' LIMIT 1), NULL, (SELECT id FROM warehouses LIMIT 1),
  'pending', 150000, 15000, 'First demo order'
);

INSERT INTO order_items (order_id, name, quantity, price)
VALUES ((SELECT id FROM orders WHERE order_code='ORD1001'), 'Sample Product', 2, 75000);

INSERT INTO order_status_history (order_id, status, note, updated_by)
VALUES ((SELECT id FROM orders WHERE order_code='ORD1001'), 'pending', 'Order created', (SELECT id FROM users WHERE role='seller' LIMIT 1));

