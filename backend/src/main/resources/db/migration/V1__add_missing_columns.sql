-- Flyway migration: add columns if missing (idempotent)
-- Adds orders.order_time, events.customer_code, menu.ingredients_text

-- orders.order_time
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_time DATETIME NULL;

-- events.customer_code
ALTER TABLE events
  ADD COLUMN IF NOT EXISTS customer_code VARCHAR(64) NULL;

-- menu.ingredients_text
ALTER TABLE menu
  ADD COLUMN IF NOT EXISTS ingredients_text TEXT NULL;
