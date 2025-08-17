DELETE FROM ratings;
DELETE FROM stores;
DELETE FROM users;
ALTER TABLE ratings AUTO_INCREMENT = 1;
ALTER TABLE stores AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;
-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  address VARCHAR(400) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'store_owner', 'admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  address VARCHAR(400) NOT NULL,
  owner_id INT,
  overall_rating DECIMAL(3,1) DEFAULT 0.0,
  total_ratings INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  store_id INT NOT NULL,
  rating INT NOT NULL,
  comment VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (store_id) REFERENCES stores(id)
);

-- Insert sample users (bcrypt hash for 'TempPass123!')
INSERT INTO users (name, email, address, password, role) VALUES
('Admin User', 'admin@example.com', 'Admin Address', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'admin'),
('Store Owner', 'owner@example.com', 'Owner Address', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'store_owner'),
('Regular User', 'user@example.com', 'User Address', '$2a$12$8EQcoPoeOlBdRH7h5sHXEuWn7o6o.QUlsIe.fwjLVoN5Tv7m3xBR2', 'user');

-- Insert sample store
INSERT INTO stores (name, email, address, owner_id) VALUES
('Green Hat Store', 'greenhat@example.com', '123 Green St', 2);

-- Insert sample rating
INSERT INTO ratings (user_id, store_id, rating, comment) VALUES
(3, 1, 5, 'Great store!');
