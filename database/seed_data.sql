-- Seed Data for Garment Sampling Management System

USE garment_sampling_db;

-- Insert default manager user (password: admin123)
INSERT INTO users (employee_id, full_name, username, email, password_hash, role, is_active) VALUES
('EMP001', 'System Administrator', 'admin', 'admin@garment.com', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'manager', TRUE);

-- Insert sample merchants
INSERT INTO merchants (merchant_name, is_active) VALUES
('ABC Trading Co.', TRUE),
('XYZ Exports Ltd.', TRUE),
('Global Fashion Inc.', TRUE),
('Style Hub International', TRUE);

-- Insert sample buyers
INSERT INTO buyers (buyer_name, merchant_id, is_active) VALUES
('H&M', 1, TRUE),
('Zara', 1, TRUE),
('Nike', 2, TRUE),
('Adidas', 2, TRUE),
('Uniqlo', 3, TRUE),
('Gap', 4, TRUE);
