-- =================================================================
-- StockPulse Seed Data
-- Run AFTER schema.sql
-- =================================================================

-- Default tenant (your first customer / your own business)
INSERT INTO tenants (id, name, slug, plan, currency) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Demo Store', 'demo', 'pro', 'GBP');

-- Default users (password: Stockpulse2024!)
-- BCrypt hash of "Stockpulse2024!"
INSERT INTO users (id, tenant_id, email, password_hash, full_name, role) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
     'owner@demo.stockpulse.app', '$2a$12$LJ3m4ys3Gkl0TdXRVZjxaeVPJCzZDrT5WMdFzlSHPRXOUSxGFyVKa',
     'Store Owner', 'OWNER'),
    ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
     'staff@demo.stockpulse.app', '$2a$12$LJ3m4ys3Gkl0TdXRVZjxaeVPJCzZDrT5WMdFzlSHPRXOUSxGFyVKa',
     'Alex Johnson', 'STAFF'),
    ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001',
     'manager@demo.stockpulse.app', '$2a$12$LJ3m4ys3Gkl0TdXRVZjxaeVPJCzZDrT5WMdFzlSHPRXOUSxGFyVKa',
     'Sam Manager', 'MANAGER');

-- Categories
INSERT INTO categories (tenant_id, name, icon, color, sort_order) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Food & Beverage', '🍽️', '#f59e0b', 1),
    ('a0000000-0000-0000-0000-000000000001', 'Medicine', '💊', '#ef4444', 2),
    ('a0000000-0000-0000-0000-000000000001', 'Cosmetics', '✨', '#ec4899', 3),
    ('a0000000-0000-0000-0000-000000000001', 'Chemicals', '🧪', '#8b5cf6', 4),
    ('a0000000-0000-0000-0000-000000000001', 'Supplements', '💪', '#10b981', 5),
    ('a0000000-0000-0000-0000-000000000001', 'Electronics', '🔌', '#3b82f6', 6),
    ('a0000000-0000-0000-0000-000000000001', 'Other', '📦', '#6b7280', 99);

-- Suppliers
INSERT INTO suppliers (tenant_id, name, contact_name, email, phone) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'FreshFields Dairy', 'Mark Thompson', 'mark@freshfields.co.uk', '+44 20 7123 4567'),
    ('a0000000-0000-0000-0000-000000000001', 'MedSupply UK', 'Sarah Chen', 'sarah@medsupply.co.uk', '+44 20 7234 5678'),
    ('a0000000-0000-0000-0000-000000000001', 'BeautyWholesale Ltd', 'Lisa Park', 'lisa@beautywholesale.co.uk', '+44 20 7345 6789');

-- Budget categories
INSERT INTO budget_categories (tenant_id, name, monthly_limit, color) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Inventory Purchases', 5000.00, '#3b82f6'),
    ('a0000000-0000-0000-0000-000000000001', 'Rent & Utilities', 2000.00, '#f59e0b'),
    ('a0000000-0000-0000-0000-000000000001', 'Staff Wages', 3000.00, '#10b981'),
    ('a0000000-0000-0000-0000-000000000001', 'Marketing', 500.00, '#ec4899'),
    ('a0000000-0000-0000-0000-000000000001', 'Miscellaneous', 300.00, '#6b7280');

-- Sample products (using subqueries for category IDs)
INSERT INTO products (tenant_id, name, sku, barcode, category_id, quantity, unit, buy_price, sell_price, expiry_date, batch_number, location, low_stock_threshold, created_by) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Organic Whole Milk', 'MLK-001', '5000127012509', (SELECT id FROM categories WHERE name='Food & Beverage' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 24, 'bottles', 1.20, 2.49, CURRENT_DATE + INTERVAL '4 days', 'B2024-0891', 'Cold Storage A - Shelf 2', 10, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Ibuprofen 200mg', 'MED-042', '5000167018204', (SELECT id FROM categories WHERE name='Medicine' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 150, 'tablets', 0.80, 3.99, CURRENT_DATE + INTERVAL '19 days', 'PH-2024-445', 'Shelf B2', 20, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Sunscreen SPF50', 'COS-018', '5000167028301', (SELECT id FROM categories WHERE name='Cosmetics' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 40, 'tubes', 4.50, 11.99, CURRENT_DATE + INTERVAL '186 days', 'CS-2024-112', 'Shelf C1', 8, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Canned Tuna Chunks', 'FNB-099', '5000127098765', (SELECT id FROM categories WHERE name='Food & Beverage' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 200, 'cans', 0.65, 1.49, CURRENT_DATE - INTERVAL '2 days', 'B2024-0712', 'Warehouse D - Aisle 3', 30, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Vitamin D3 1000IU', 'SUP-007', '5000198034521', (SELECT id FROM categories WHERE name='Supplements' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 60, 'capsules', 3.00, 8.95, CURRENT_DATE + INTERVAL '7 days', 'VS-2024-089', 'Shelf A3', 15, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Hand Sanitizer 500ml', 'CHM-033', '5000156078901', (SELECT id FROM categories WHERE name='Chemicals' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 80, 'bottles', 1.10, 3.49, CURRENT_DATE + INTERVAL '344 days', 'HS-2024-567', 'Storage E', 12, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Greek Yogurt 500g', 'FNB-112', '5000127112345', (SELECT id FROM categories WHERE name='Food & Beverage' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 48, 'cups', 0.55, 1.29, CURRENT_DATE + INTERVAL '1 day', 'B2024-0902', 'Cold Storage A - Shelf 1', 15, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Eye Drops 10ml', 'MED-055', '5000167055678', (SELECT id FROM categories WHERE name='Medicine' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 30, 'vials', 2.80, 7.49, CURRENT_DATE + INTERVAL '59 days', 'PH-2024-501', 'Shelf B1', 8, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Whey Protein 2kg', 'SUP-015', '5000198045632', (SELECT id FROM categories WHERE name='Supplements' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 18, 'bags', 15.00, 34.99, CURRENT_DATE + INTERVAL '240 days', 'WP-2024-034', 'Shelf A1', 5, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Paracetamol 500mg', 'MED-001', '5000167001234', (SELECT id FROM categories WHERE name='Medicine' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 300, 'tablets', 0.50, 2.99, CURRENT_DATE + INTERVAL '89 days', 'PH-2024-612', 'Shelf B3', 50, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Moisturising Cream 200ml', 'COS-025', '5000167025001', (SELECT id FROM categories WHERE name='Cosmetics' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 5, 'jars', 3.20, 9.99, CURRENT_DATE + INTERVAL '120 days', 'CS-2024-078', 'Shelf C2', 8, 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', 'Orange Juice 1L', 'FNB-045', '5000127045678', (SELECT id FROM categories WHERE name='Food & Beverage' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 36, 'cartons', 0.80, 1.89, CURRENT_DATE + INTERVAL '12 days', 'B2024-0934', 'Cold Storage B', 12, 'b0000000-0000-0000-0000-000000000001');

-- Sample expenses
INSERT INTO expenses (tenant_id, budget_category_id, description, amount, expense_date, created_by) VALUES
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM budget_categories WHERE name='Inventory Purchases' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 'Weekly dairy order - FreshFields', 245.60, CURRENT_DATE - INTERVAL '3 days', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM budget_categories WHERE name='Inventory Purchases' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 'Medicine restock - MedSupply', 389.00, CURRENT_DATE - INTERVAL '7 days', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM budget_categories WHERE name='Rent & Utilities' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 'Monthly rent - February', 1800.00, CURRENT_DATE - INTERVAL '12 days', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM budget_categories WHERE name='Staff Wages' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 'Staff wages - Week 6', 1200.00, CURRENT_DATE - INTERVAL '5 days', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM budget_categories WHERE name='Marketing' AND tenant_id='a0000000-0000-0000-0000-000000000001'), 'Instagram ad campaign', 120.00, CURRENT_DATE - INTERVAL '2 days', 'b0000000-0000-0000-0000-000000000001');

-- Sample stock movements (for audit trail)
INSERT INTO stock_movements (tenant_id, product_id, movement_type, quantity, quantity_before, quantity_after, unit_cost, reference, created_by) VALUES
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM products WHERE sku='MLK-001'), 'IN', 24, 0, 24, 1.20, 'PO-2024-0891', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM products WHERE sku='MED-042'), 'IN', 200, 0, 200, 0.80, 'PO-2024-0445', 'b0000000-0000-0000-0000-000000000001'),
    ('a0000000-0000-0000-0000-000000000001', (SELECT id FROM products WHERE sku='MED-042'), 'OUT', 50, 200, 150, 0.80, 'SALE-2024-112', 'b0000000-0000-0000-0000-000000000002');
