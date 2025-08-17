-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS store_rating_db;
USE store_rating_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address TEXT NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user', 'store_owner') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address TEXT NOT NULL,
  owner_id INT,
  overall_rating DECIMAL(2,1) DEFAULT 0.0,
  total_ratings INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  store_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_store_rating (user_id, store_id)
);

-- Insert default admin user
INSERT IGNORE INTO users (name, email, address, password, role) VALUES 
('System Administrator', 'admin@store.com', '123 Admin Street, Admin City', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'admin'),
('Store Owner Demo', 'owner@store.com', '456 Store Avenue, Store City', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'store_owner'),
('Normal User Demo', 'user@store.com', '789 User Lane, User Town', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'user');

-- Insert sample stores
INSERT IGNORE INTO stores (name, email, address, owner_id, overall_rating, total_ratings) VALUES 
('TechMart Electronics Store', 'info@techmart.com', '100 Technology Boulevard, Tech District, Metro City', 2, 4.2, 127),
('Fashion Forward Boutique', 'contact@fashionforward.com', '200 Style Street, Fashion Quarter, Metro City', NULL, 4.7, 89),
('GreenLeaf Organic Market', 'hello@greenleaf.com', '300 Organic Way, Health District, Metro City', NULL, 4.1, 234),
('BookHaven Literary Bookstore', 'books@bookhaven.com', '400 Reading Road, Culture Quarter, Metro City', NULL, 4.5, 156),
('CoffeeCorner Premium Roasters', 'brew@coffeecorner.com', '500 Brew Boulevard, Cafe District, Metro City', NULL, 4.3, 203);

-- Insert sample ratings
INSERT IGNORE INTO ratings (user_id, store_id, rating, comment) VALUES 
(3, 1, 4, 'Great electronics store with knowledgeable staff'),
(3, 3, 5, 'Best organic produce in the city!'),
(3, 5, 3, 'Good coffee but service could be better');