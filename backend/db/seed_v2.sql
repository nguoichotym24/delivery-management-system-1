-- Minimal seed data for schema v2

-- Provinces
INSERT INTO provinces (code, name) VALUES
  ('HCM', 'Ho Chi Minh City'),
  ('HN', 'Ha Noi')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Warehouses
INSERT INTO warehouses (code, name, province_id, address)
VALUES
  ('WH-HCM', 'HCM Hub', (SELECT id FROM provinces WHERE code='HCM'), 'District 1, HCMC'),
  ('WH-HN',  'HN Hub',  (SELECT id FROM provinces WHERE code='HN'),  'Hoan Kiem, Hanoi')
ON DUPLICATE KEY UPDATE name=VALUES(name), province_id=VALUES(province_id), address=VALUES(address);

-- Coverage mapping
INSERT INTO warehouse_coverage (warehouse_id, province_id)
SELECT w.id, p.id FROM warehouses w JOIN provinces p ON (w.code='WH-HCM' AND p.code='HCM')
ON DUPLICATE KEY UPDATE province_id = VALUES(province_id);
INSERT INTO warehouse_coverage (warehouse_id, province_id)
SELECT w.id, p.id FROM warehouses w JOIN provinces p ON (w.code='WH-HN' AND p.code='HN')
ON DUPLICATE KEY UPDATE province_id = VALUES(province_id);

-- Users (password hash corresponds to 'password')
-- bcrypt hash: $2a$10$Kq0p4O9jzFZGFo0Yp0eKqumA8FQJZq5lAq9yHfK2rXq8w0u4bO9.a
INSERT INTO users (uuid, email, password_hash, name, role, phone, address) VALUES
  (UUID(), 'alice.customer@example.com', '$2a$10$yq9KCf2xgqb5c9SzmAXQA.A8PMKlKtrlKKMTyXbgZSCaUD9KKgs/a', 'Alice Customer', 'customer', '0901000001', 'Hanoi'),
  (UUID(), 'bob.seller@example.com',     '$2a$10$yq9KCf2xgqb5c9SzmAXQA.A8PMKlKtrlKKMTyXbgZSCaUD9KKgs/a', 'Bob Seller',    'seller',   '0902000002', 'HCMC'),
  (UUID(), 'charlie.shipper@example.com','$2a$10$yq9KCf2xgqb5c9SzmAXQA.A8PMKlKtrlKKMTyXbgZSCaUD9KKgs/a', 'Charlie Shipper','shipper', '0903000003', 'Hanoi'),
  (UUID(), 'wh.manager@example.com',     '$2a$10$yq9KCf2xgqb5c9SzmAXQA.A8PMKlKtrlKKMTyXbgZSCaUD9KKgs/a', 'Wendy Hub',     'warehouse','0904000004', 'HCMC'),
  (UUID(), 'admin@example.com',          '$2a$10$yq9KCf2xgqb5c9SzmAXQA.A8PMKlKtrlKKMTyXbgZSCaUD9KKgs/a', 'Admin',         'admin',    '0905000005', 'HQ')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Role mappings
INSERT INTO sellers (user_id, store_name, province_id)
SELECT u.id, 'ABC Electronics', (SELECT id FROM provinces WHERE code='HCM') FROM users u WHERE u.email='bob.seller@example.com'
ON DUPLICATE KEY UPDATE store_name=VALUES(store_name), province_id=VALUES(province_id);

INSERT INTO customers (user_id, province_id)
SELECT u.id, (SELECT id FROM provinces WHERE code='HN') FROM users u WHERE u.email='alice.customer@example.com'
ON DUPLICATE KEY UPDATE province_id=VALUES(province_id);

INSERT INTO warehouse_staff (user_id, warehouse_id, position)
SELECT u.id, (SELECT id FROM warehouses WHERE code='WH-HCM'), 'Manager' FROM users u WHERE u.email='wh.manager@example.com'
ON DUPLICATE KEY UPDATE warehouse_id=VALUES(warehouse_id), position=VALUES(position);

INSERT INTO shippers (user_id, home_warehouse_id, active)
SELECT u.id, (SELECT id FROM warehouses WHERE code='WH-HN'), 1 FROM users u WHERE u.email='charlie.shipper@example.com'
ON DUPLICATE KEY UPDATE home_warehouse_id=VALUES(home_warehouse_id), active=VALUES(active);

-- A sample order: Seller in HCMC -> Customer in Hanoi
INSERT INTO orders (
  uuid, order_code, tracking_number, seller_id, customer_id,
  origin_warehouse_id, destination_warehouse_id, current_warehouse_id,
  status, total_amount, shipping_fee, notes
) VALUES (
  UUID(), 'ORD2001', 'TRK2001',
  (SELECT id FROM users WHERE email='bob.seller@example.com'),
  (SELECT id FROM users WHERE email='alice.customer@example.com'),
  (SELECT id FROM warehouses WHERE code='WH-HCM'),
  (SELECT id FROM warehouses WHERE code='WH-HN'),
  (SELECT id FROM warehouses WHERE code='WH-HCM'),
  'created', 150000, 15000, 'Schema v2 demo order'
);

INSERT INTO order_items (order_id, name, quantity, price)
VALUES ((SELECT id FROM orders WHERE order_code='ORD2001'), 'Sample Phone', 1, 150000);

INSERT INTO order_status_history (order_id, status, note, updated_by)
VALUES ((SELECT id FROM orders WHERE order_code='ORD2001'), 'created', 'Order created by seller', (SELECT id FROM users WHERE email='bob.seller@example.com'));
