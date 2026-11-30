-- Garment Sampling Management System Database Schema

CREATE DATABASE IF NOT EXISTS garment_sampling_db;
USE garment_sampling_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('manager', 'employee') DEFAULT 'employee' NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_id (employee_id),
    INDEX idx_username (username),
    INDEX idx_email (email)
);

-- Merchants table
CREATE TABLE IF NOT EXISTS merchants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    merchant_name VARCHAR(100) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_merchant_name (merchant_name)
);

-- Buyers table
CREATE TABLE IF NOT EXISTS buyers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    buyer_name VARCHAR(100) NOT NULL,
    merchant_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE,
    INDEX idx_merchant_id (merchant_id)
);

-- Sampling Records table
CREATE TABLE IF NOT EXISTS sampling_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    serial_number INT UNIQUE NOT NULL,
    request_received DATE NOT NULL,
    merchant_id INT NOT NULL,
    buyer_id INT NOT NULL,
    sample_purpose ENUM('P.P.', 'C.S.') NOT NULL,
    style_number VARCHAR(50) NOT NULL,
    order_number VARCHAR(50),
    product_number VARCHAR(50),
    season VARCHAR(50),
    material_details TEXT,
    division_description TEXT,
    sample_size VARCHAR(50),
    sample_quantity INT,
    sample_consumed INT DEFAULT 0,
    completion_date DATE,
    remarks TEXT,
    status ENUM('pending', 'in_progress', 'completed', 'on_hold', 'overdue') DEFAULT 'pending' NOT NULL,
    created_by INT NOT NULL,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE RESTRICT,
    FOREIGN KEY (buyer_id) REFERENCES buyers(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_serial_number (serial_number),
    INDEX idx_request_received (request_received),
    INDEX idx_merchant_id (merchant_id),
    INDEX idx_buyer_id (buyer_id),
    INDEX idx_style_number (style_number),
    INDEX idx_status (status)
);

-- Audit Logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    record_id INT NOT NULL,
    action VARCHAR(20) NOT NULL,
    old_values TEXT,
    new_values TEXT,
    action_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_record_id (record_id),
    INDEX idx_action_timestamp (action_timestamp)
);
