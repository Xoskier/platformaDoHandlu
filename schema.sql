CREATE DATABASE IF NOT EXISTS platforma_handlu;
USE platforma_handlu;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(255) NOT NULL,
    balance DECIMAL(10, 2) DEFAULT 1000.00
);

CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0.00,
    owner_id INT DEFAULT NULL,
    seller_id INT DEFAULT NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS trade_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seller_id INT NOT NULL,
    buyer_id INT NOT NULL,
    item_id INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    trade_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES users(id),
    FOREIGN KEY (buyer_id) REFERENCES users(id)
);

INSERT INTO items (name, price, owner_id, seller_id) VALUES 
('Miecz Stalowy', 150.00, NULL, NULL),
('Tarcza Drewniana', 80.00, NULL, NULL),
('Eliksir Zdrowia', 50.00, NULL, NULL),
('Zbroja Skórzana', 300.00, NULL, NULL);