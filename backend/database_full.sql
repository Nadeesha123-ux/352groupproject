-- Drop tables if they exist
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS tables;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS menu_item_ingredients;
DROP TABLE IF EXISTS menu;
DROP TABLE IF EXISTS staff;
DROP TABLE IF EXISTS users;

CREATE DATABASE IF NOT EXISTS restaurant;
USE restaurant;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  name VARCHAR(255),
  role ENUM('customer','receptionist','chef','admin'),
  staffId VARCHAR(50),
  phone VARCHAR(20),
  profileImage VARCHAR(255)
);

CREATE TABLE staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staffId VARCHAR(50) UNIQUE,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  address VARCHAR(255),
  nic VARCHAR(50),
  role ENUM('receptionist','chef','admin'),
  -- Added 'event coordinator' to staff roles
  salary DECIMAL(10,2),
  enrollDate DATE,
  resignDate DATE,
  profileImage VARCHAR(255),
  password VARCHAR(255)
);

CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  description TEXT,
  price DECIMAL(10,2),
  image VARCHAR(255)
);

CREATE TABLE ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(10) UNIQUE,
  status ENUM('available','occupied') DEFAULT 'available',
  customer_code VARCHAR(50),
  seats INT
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  menu_id INT,
  quantity INT,
  status VARCHAR(50),
  order_time DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menu(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  type ENUM('table','room'),
  number VARCHAR(10),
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
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE customer (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customerId VARCHAR(50) UNIQUE,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  address VARCHAR(255),
  dob DATE,
  profileImage VARCHAR(255)
);

CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  rating INT,
  comment TEXT,
  date DATE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE menu_item_ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_item_id INT,
  ingredient_id INT,
  FOREIGN KEY (menu_item_id) REFERENCES menu(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Sample data
