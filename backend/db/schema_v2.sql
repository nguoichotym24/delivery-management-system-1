-- Delivery Management System Schema v2 (normalized)
-- Focus: clear relations for warehouses, shippers, routing, and status flow.

-- Reference tables
CREATE TABLE IF NOT EXISTS provinces (
  id           SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code         VARCHAR(16) NOT NULL UNIQUE,
  name         VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS warehouses (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(32) NOT NULL UNIQUE,
  name          VARCHAR(190) NOT NULL,
  province_id   SMALLINT UNSIGNED NOT NULL,
  address       VARCHAR(255) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid          VARCHAR(36) NOT NULL UNIQUE,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(190) NOT NULL,
  role          ENUM('customer','seller','warehouse','shipper','admin') NOT NULL,
  phone         VARCHAR(50),
  address       VARCHAR(255),
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Role-specific tables
CREATE TABLE IF NOT EXISTS sellers (
  user_id       BIGINT UNSIGNED PRIMARY KEY,
  store_name    VARCHAR(190),
  province_id   SMALLINT UNSIGNED NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  user_id       BIGINT UNSIGNED PRIMARY KEY,
  province_id   SMALLINT UNSIGNED NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS warehouse_staff (
  user_id       BIGINT UNSIGNED PRIMARY KEY,
  warehouse_id  BIGINT UNSIGNED NOT NULL,
  position      VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS shippers (
  user_id          BIGINT UNSIGNED PRIMARY KEY,
  home_warehouse_id BIGINT UNSIGNED NOT NULL,
  active           TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (home_warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;

-- Warehouse coverage mapping (assign province -> warehouse)
CREATE TABLE IF NOT EXISTS warehouse_coverage (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  warehouse_id  BIGINT UNSIGNED NOT NULL,
  province_id   SMALLINT UNSIGNED NOT NULL,
  UNIQUE KEY uniq_cov (warehouse_id, province_id),
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
  FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB;

-- Orders and fulfillment
CREATE TABLE IF NOT EXISTS orders (
  id                    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid                  VARCHAR(36) NOT NULL UNIQUE,
  order_code            VARCHAR(30) NOT NULL UNIQUE,
  tracking_number       VARCHAR(30) NOT NULL UNIQUE,
  seller_id             BIGINT UNSIGNED NOT NULL,
  customer_id           BIGINT UNSIGNED NOT NULL,
  origin_warehouse_id   BIGINT UNSIGNED NOT NULL,    -- warehouse near seller
  destination_warehouse_id BIGINT UNSIGNED NOT NULL, -- warehouse near customer
  current_warehouse_id  BIGINT UNSIGNED NULL,        -- where it is now
  shipper_id            BIGINT UNSIGNED NULL,
  status                ENUM(
    'created',
    'seller_ready',
    'to_origin_wh',
    'arrived_origin_wh',
    'to_dest_wh',
    'arrived_dest_wh',
    'assigned_shipper',
    'out_for_delivery',
    'delivered',
    'delivery_failed',
    'returned',
    'cancelled'
  ) NOT NULL DEFAULT 'created',
  total_amount          DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_fee          DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes                 TEXT,
  created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (origin_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (destination_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (current_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (shipper_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   BIGINT UNSIGNED NOT NULL,
  name       VARCHAR(190) NOT NULL,
  quantity   INT NOT NULL,
  price      DECIMAL(12,2) NOT NULL,
  image      VARCHAR(255),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_media (
  id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id  BIGINT UNSIGNED NOT NULL,
  type      ENUM('image','video') NOT NULL,
  url       VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_status_history (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   BIGINT UNSIGNED NOT NULL,
  status     ENUM(
    'created','seller_ready','to_origin_wh','arrived_origin_wh','to_dest_wh','arrived_dest_wh',
    'assigned_shipper','out_for_delivery','delivered','delivery_failed','returned','cancelled'
  ) NOT NULL,
  note       VARCHAR(255),
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Transfer legs between warehouses
CREATE TABLE IF NOT EXISTS order_transfers (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id          BIGINT UNSIGNED NOT NULL,
  from_warehouse_id BIGINT UNSIGNED NULL,
  to_warehouse_id   BIGINT UNSIGNED NULL,
  status            ENUM('planned','in_transit','arrived','cancelled') NOT NULL DEFAULT 'planned',
  departed_at       DATETIME NULL,
  arrived_at        DATETIME NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (from_warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL,
  FOREIGN KEY (to_warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Shipper assignment lifecycle
CREATE TABLE IF NOT EXISTS shipper_assignments (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id      BIGINT UNSIGNED NOT NULL,
  warehouse_id  BIGINT UNSIGNED NOT NULL, -- assigning warehouse (usually destination)
  shipper_id    BIGINT UNSIGNED NOT NULL,
  status        ENUM('assigned','accepted','rejected','completed','failed') NOT NULL DEFAULT 'assigned',
  assigned_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  accepted_at   DATETIME NULL,
  completed_at  DATETIME NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (shipper_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- System configuration
CREATE TABLE IF NOT EXISTS system_config (
  id        TINYINT PRIMARY KEY,
  commission_percent INT NOT NULL
) ENGINE=InnoDB;

INSERT INTO system_config (id, commission_percent)
  VALUES (1, 25)
  ON DUPLICATE KEY UPDATE commission_percent=VALUES(commission_percent);

