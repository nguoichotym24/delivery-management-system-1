-- Delivery Management System Schema (MySQL)

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid          VARCHAR(36) NOT NULL UNIQUE,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(190) NOT NULL,
  role          ENUM('customer','seller','warehouse','shipper','admin') NOT NULL,
  phone         VARCHAR(50),
  address       VARCHAR(255),
  avatar        VARCHAR(255),
  warehouse_id  BIGINT UNSIGNED NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS warehouses (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(190) NOT NULL,
  address       VARCHAR(255) NOT NULL,
  manager_user_id BIGINT UNSIGNED,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_user_id) REFERENCES users(id) ON DELETE SET NULL
);

ALTER TABLE users
  ADD CONSTRAINT fk_users_warehouse
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS orders (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid              VARCHAR(36) NOT NULL UNIQUE,
  order_code        VARCHAR(30) NOT NULL UNIQUE,
  tracking_number   VARCHAR(30) NOT NULL UNIQUE,
  customer_id       BIGINT UNSIGNED NULL,
  customer_name     VARCHAR(190) NOT NULL,
  customer_phone    VARCHAR(50) NOT NULL,
  customer_address  VARCHAR(255) NOT NULL,
  seller_id         BIGINT UNSIGNED NOT NULL,
  shipper_id        BIGINT UNSIGNED NULL,
  warehouse_id      BIGINT UNSIGNED NULL,
  status            ENUM('pending','confirmed','warehouse_received','assigned_shipper','in_transit','delivered','cancelled','returned') NOT NULL DEFAULT 'pending',
  total_amount      DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_fee      DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes             TEXT,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (shipper_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   BIGINT UNSIGNED NOT NULL,
  name       VARCHAR(190) NOT NULL,
  quantity   INT NOT NULL,
  price      DECIMAL(12,2) NOT NULL,
  image      VARCHAR(255),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_media (
  id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id  BIGINT UNSIGNED NOT NULL,
  type      ENUM('image','video') NOT NULL,
  url       VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   BIGINT UNSIGNED NOT NULL,
  status     ENUM('pending','confirmed','warehouse_received','assigned_shipper','in_transit','delivered','cancelled','returned') NOT NULL,
  note       VARCHAR(255),
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS system_config (
  id        TINYINT PRIMARY KEY,
  commission_percent INT NOT NULL
);

INSERT INTO system_config (id, commission_percent)
  VALUES (1, 25)
  ON DUPLICATE KEY UPDATE commission_percent=VALUES(commission_percent);
