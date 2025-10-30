-- Garage Management System Database
-- Create database
CREATE DATABASE IF NOT EXISTS garage_management;
USE garage_management;

-- Users table for authentication
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Vehicles table
CREATE TABLE vehicles (
    registration VARCHAR(20) PRIMARY KEY,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    owner_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- Services table
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_number VARCHAR(20) UNIQUE NOT NULL,
    service_date DATE NOT NULL,
    vehicle_reg VARCHAR(20) NOT NULL,
    customer_id INT NOT NULL,
    service_type ENUM('regular', 'repair', 'oil-change', 'brake-service', 'tire-service', 'other') NOT NULL,
    mechanic VARCHAR(100) NOT NULL,
    description TEXT,
    labor_cost DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('pending', 'in-progress', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_reg) REFERENCES vehicles(registration) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- Service items table (parts and materials used)
CREATE TABLE service_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT NOT NULL,
    item_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- Bills table
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bill_number VARCHAR(20) UNIQUE NOT NULL,
    bill_date DATE NOT NULL,
    service_id INT NOT NULL,
    customer_id INT NOT NULL,
    vehicle_reg VARCHAR(20) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('paid', 'unpaid', 'overdue') DEFAULT 'unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_reg) REFERENCES vehicles(registration) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_vehicles_owner ON vehicles(owner_id);
CREATE INDEX idx_services_date ON services(service_date);
CREATE INDEX idx_services_status ON services(status);
CREATE INDEX idx_services_customer ON services(customer_id);
CREATE INDEX idx_bills_date ON bills(bill_date);
CREATE INDEX idx_bills_status ON bills(status);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, password, role) VALUES 
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('staff', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff');

-- Insert sample data
INSERT INTO customers (name, phone, email, address) VALUES 
('John Doe', '+1234567890', 'john@email.com', '123 Main St, City'),
('Jane Smith', '+0987654321', 'jane@email.com', '456 Oak Ave, Town'),
('Mike Johnson', '+1122334455', 'mike@email.com', '789 Pine Rd, Village');

INSERT INTO vehicles (registration, make, model, year, owner_id) VALUES 
('ABC123', 'Toyota', 'Camry', 2020, 1),
('XYZ789', 'Honda', 'Civic', 2019, 2),
('DEF456', 'Ford', 'Focus', 2021, 3);

INSERT INTO services (job_number, service_date, vehicle_reg, customer_id, service_type, mechanic, description, labor_cost, status) VALUES 
('JOB001', '2024-01-15', 'ABC123', 1, 'oil-change', 'Mike Johnson', 'Regular oil change service', 50.00, 'completed'),
('JOB002', '2024-01-16', 'XYZ789', 2, 'brake-service', 'Tom Wilson', 'Brake pad replacement', 120.00, 'in-progress'),
('JOB003', '2024-01-17', 'DEF456', 3, 'regular', 'Mike Johnson', 'Regular maintenance check', 80.00, 'pending');

INSERT INTO service_items (service_id, item_name, quantity, unit_price) VALUES 
(1, 'Engine Oil', 4, 15.00),
(1, 'Oil Filter', 1, 12.00),
(2, 'Brake Pads', 4, 25.00),
(2, 'Brake Fluid', 1, 15.00),
(3, 'Air Filter', 1, 20.00),
(3, 'Spark Plugs', 4, 8.00);

INSERT INTO bills (bill_number, bill_date, service_id, customer_id, vehicle_reg, subtotal, tax_amount, total_amount, status) VALUES 
('BILL20240115001', '2024-01-15', 1, 1, 'ABC123', 108.00, 10.80, 118.80, 'paid');

-- Create views for easier reporting
CREATE VIEW service_summary AS
SELECT 
    s.job_number,
    s.service_date,
    s.service_type,
    s.mechanic,
    s.status,
    v.registration,
    v.make,
    v.model,
    c.name as customer_name,
    c.phone as customer_phone,
    (s.labor_cost + COALESCE(items_total.total, 0)) as total_cost
FROM services s
JOIN vehicles v ON s.vehicle_reg = v.registration
JOIN customers c ON s.customer_id = c.id
LEFT JOIN (
    SELECT service_id, SUM(total_price) as total
    FROM service_items
    GROUP BY service_id
) items_total ON s.id = items_total.service_id;

CREATE VIEW monthly_revenue AS
SELECT 
    YEAR(bill_date) as year,
    MONTH(bill_date) as month,
    COUNT(*) as total_bills,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as average_bill
FROM bills
WHERE status = 'paid'
GROUP BY YEAR(bill_date), MONTH(bill_date)
ORDER BY year DESC, month DESC;