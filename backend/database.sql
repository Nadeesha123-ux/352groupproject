DROP TABLE IF EXISTS customer;
CREATE TABLE IF NOT EXISTS customer (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id VARCHAR(255) UNIQUE,
  customer_code VARCHAR(255),
  address VARCHAR(255),
  dob DATE,
  email VARCHAR(255),
  name VARCHAR(255),
  phone VARCHAR(20),
  profile_image VARCHAR(255)
);

-- TABLE CREATION SECTION

-- Event Package Table
-- Sample data for event_package
INSERT INTO event_package (name, description, image, min_guests, max_guests, price) VALUES
('Gold Package', 'Premium event package with gourmet menu and decorations', 'gold.jpg', 50, 200, 2500.00),
('Silver Package', 'Standard event package with buffet menu', 'silver.jpg', 20, 100, 1500.00),
('Bronze Package', 'Basic event package for small gatherings', 'bronze.jpg', 10, 40, 800.00);
CREATE TABLE IF NOT EXISTS event_package (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  image VARCHAR(255),
  min_guests INT,
  max_guests INT,
  price DECIMAL(10,2)
);
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  name VARCHAR(255),
  username VARCHAR(255),
  role ENUM('customer','receptionist','chef','admin'),
  staff_id VARCHAR(50),
  phone VARCHAR(20),
  profile_image VARCHAR(255),
  ref_id VARCHAR(255),
  customer_id INT,
  FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  description TEXT,
  price DECIMAL(10,2),
  role ENUM('customer','receptionist','chef','admin','event coordinator'),
  category VARCHAR(100),
  availability BOOLEAN
);

CREATE TABLE tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(10) UNIQUE,
  status ENUM('available','occupied') DEFAULT 'available',
  customer_code VARCHAR(50),
  seats INT,
  -- Removed unused 'number' column
  capacity INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS room (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  capacity INT,
  customer_code VARCHAR(50),
  status VARCHAR(20)
);

CREATE TABLE ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  quantity INT,
  unit VARCHAR(50)
);

DROP TABLE IF EXISTS menu_item_ingredients;
CREATE TABLE menu_item_ingredients (
  menu_item_id INT NOT NULL,
  ingredients VARCHAR(255) NOT NULL,
  PRIMARY KEY (menu_item_id, ingredients),
  FOREIGN KEY (menu_item_id) REFERENCES menu(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  menu_id INT,
  quantity INT,
  status VARCHAR(50),
  order_time DATETIME,
  customer_code VARCHAR(50),
  table_code VARCHAR(50),
  customer_id INT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menu(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  type ENUM('table','room'),
  number VARCHAR(10),
  table_number VARCHAR(10),
  date DATE,
  time VARCHAR(10),
  guests INT,
  status VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  eventCode VARCHAR(50),
  customerCode VARCHAR(50),
  package VARCHAR(100),
  date DATE,
  time VARCHAR(50),
  guests INT,
  status VARCHAR(50),
  advance DECIMAL(10,2),
  remaining DECIMAL(10,2),
  total DECIMAL(10,2),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE staff (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  staff_id VARCHAR(50) UNIQUE,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  address VARCHAR(255),
  nic VARCHAR(20),
  role ENUM('receptionist','chef','admin','event coordinator'),
  salary DECIMAL(10,2),
  enroll_date DATE,
  resign_date DATE NULL,
  profile_image VARCHAR(255),
  password VARCHAR(255)
);

CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  rating INT,
  customer BIGINT,
  customer_name VARCHAR(255),
  comments TEXT,
  message TEXT,
  date DATE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- SAMPLE DATA SECTION
-- PATCH: Add missing columns for backend compatibility
-- Add 'number' column to tables if not exists
ALTER TABLE tables ADD COLUMN number VARCHAR(10) AFTER id;

-- Add 'table_number' column to orders if not exists
ALTER TABLE orders ADD COLUMN table_number VARCHAR(50) AFTER customer_code;

INSERT INTO users (email, password, name, role, staffId, phone, profileImage) VALUES
('admin@restaurant.com', 'adminpass', 'Admin User', 'admin', 'AD1001', '0987654321', 'admin.jpg'),
('alice@restaurant.com', 'alicepass', 'Alice Receptionist', 'receptionist', 'ST1001', '1234567890', 'alice.jpg'),
('chef@restaurant.com', 'chefpass', 'Chef Bob', 'chef', 'ST1002', '1112223333', 'chef.jpg'),
('customer@restaurant.com', 'custpass', 'Customer Joe', 'customer', NULL, '2223334444', 'customer.jpg');

INSERT INTO menu (name, description, price, image) VALUES
('Margherita Pizza', 'Classic cheese pizza', 9.99, 'pizza.jpg'),
('Veggie Burger', 'Burger with fresh veggies', 7.49, 'burger.jpg'),
('Pasta Alfredo', 'Creamy Alfredo pasta', 8.99, 'pasta.jpg');

INSERT INTO tables (table_number, status, customer_code, seats) VALUES
('T1', 'available', NULL, 4),
('T2', 'available', NULL, 6),
('T3', 'occupied', 'TC123456', 2);

INSERT INTO ingredients (name, quantity, unit) VALUES
('Tomato', 100, 'pcs'),
('Cheese', 50, 'kg'),
('Pasta', 30, 'kg');

-- Example: Add ingredients for menu items (replace with real data as needed)
INSERT INTO menu_item_ingredients (menu_item_id, ingredients) VALUES
(1, 'Tomato'),
(1, 'Cheese'),
(3, 'Pasta');

INSERT INTO orders (user_id, menu_id, quantity, status, order_time) VALUES
(1, 1, 2, 'pending', NOW()),
(2, 2, 1, 'completed', NOW());

INSERT INTO reservations (user_id, type, number, date, time, guests, status) VALUES
(1, 'table', 'T1', '2025-09-20', '19:00', 4, 'confirmed'),
(2, 'room', 'R1', '2025-09-21', '20:00', 10, 'pending');

INSERT INTO events (user_id, eventCode, customerCode, package, date, time, guests, status, advance, remaining, total) VALUES
(1, 'EV123', 'CU123', 'Gold Package', '2025-09-25', '18:00-23:00', 100, 'confirmed', 1000.00, 1500.00, 2500.00),
(2, 'EV124', 'CU124', 'Silver Package', '2025-09-26', '17:00-22:00', 50, 'pending', 500.00, 1000.00, 1500.00);

INSERT INTO staff (staffId, name, email, phone, address, nic, role, salary, enrollDate, resignDate, profileImage, password) VALUES
('ST1001', 'Alice Receptionist', 'alice@restaurant.com', '1234567890', '123 Main St', 'NIC123456', 'receptionist', 3000.00, '2023-01-01', NULL, 'alice.jpg', 'alicepass'),
('ST1002', 'Chef Bob', 'chef@restaurant.com', '1112223333', '456 Elm St', 'NIC654321', 'chef', 4000.00, '2025-08-15', NULL, 'chef.jpg', 'chefpass');

INSERT INTO feedback (user_id, rating, comments, date) VALUES
(1, 5, 'Great service!', '2025-09-19'),
(2, 4, 'Food was good, but service was slow.', '2025-09-20');
