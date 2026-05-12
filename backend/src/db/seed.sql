-- Seed data for StockFlow demo

INSERT INTO categories (name, description) VALUES
  ('Electronics', 'Electronic devices and accessories'),
  ('Office Supplies', 'Stationery and office equipment'),
  ('Furniture', 'Office and home furniture'),
  ('Computer Hardware', 'Computers, peripherals, components'),
  ('Networking', 'Network devices and cables')
ON CONFLICT (name) DO NOTHING;

INSERT INTO suppliers (name, contact_name, email, phone, address, tax_id) VALUES
  ('TechWorld Distribution', 'Michael Chen', 'sales@techworld.com', '+1-415-555-0142', '1200 Market St, San Francisco, CA', 'TX-9912345'),
  ('Global Office Supply Co.', 'Sarah Johnson', 'orders@globaloffice.com', '+1-212-555-0188', '450 5th Ave, New York, NY', 'TX-8847291'),
  ('NorthStar Furniture Ltd.', 'David Williams', 'info@northstarfurn.com', '+1-312-555-0167', '88 Wacker Dr, Chicago, IL', 'TX-7755123'),
  ('PrimeNet Components', 'Emily Rodriguez', 'support@primenet.io', '+1-650-555-0199', '300 Embarcadero, Palo Alto, CA', 'TX-6612987')
ON CONFLICT DO NOTHING;

INSERT INTO customers (name, contact_name, email, phone, address, tax_id) VALUES
  ('Acme Corporation', 'John Smith', 'purchasing@acme.com', '+1-415-555-0210', '100 Bay St, San Francisco, CA', 'CX-2210011'),
  ('Innovate Solutions Inc.', 'Linda Park', 'accounts@innovate.com', '+1-212-555-0233', '900 Park Ave, New York, NY', 'CX-2210012'),
  ('Pioneer Tech Group', 'Robert Hayes', 'finance@pioneertech.com', '+1-650-555-0244', '50 University Ave, Palo Alto, CA', 'CX-2210013'),
  ('Beacon Retail LLC', 'Jessica Tan', 'orders@beaconretail.com', '+1-312-555-0255', '200 Michigan Ave, Chicago, IL', 'CX-2210014')
ON CONFLICT DO NOTHING;

INSERT INTO products (name, sku, barcode, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit, description) VALUES
  ('Dell Latitude 5540 Laptop', 'DLL-LAT-5540', '8801234567890', 4, 1, 24, 5, 980.00, 1299.99, 'pcs', '15.6" FHD, Intel i7, 16GB RAM, 512GB SSD'),
  ('Logitech MX Master 3S Mouse', 'LOG-MX3S-BLK', '8801234567891', 1, 1, 87, 20, 65.00, 99.99, 'pcs', 'Wireless ergonomic mouse'),
  ('Herman Miller Aeron Chair', 'HM-AERON-B', '8801234567892', 3, 3, 6, 3, 950.00, 1395.00, 'pcs', 'Ergonomic office chair, size B'),
  ('Cisco Catalyst 9200 Switch', 'CSC-CAT-9200', '8801234567893', 5, 4, 12, 4, 2400.00, 3199.00, 'pcs', '24-port Gigabit managed switch'),
  ('A4 Copy Paper 80gsm (500 sheets)', 'PAP-A4-80', '8801234567894', 2, 2, 240, 50, 4.20, 6.99, 'pack', 'Premium white copy paper'),
  ('Samsung 27" 4K Monitor', 'SAM-MON-27-4K', '8801234567895', 1, 1, 18, 5, 320.00, 449.00, 'pcs', '27" UHD IPS display'),
  ('Standing Desk 60x30', 'DSK-STAND-60', '8801234567896', 3, 3, 9, 3, 380.00, 549.00, 'pcs', 'Electric height-adjustable desk'),
  ('USB-C Hub 7-in-1', 'USB-HUB-7', '8801234567897', 1, 1, 3, 15, 22.00, 39.99, 'pcs', 'Multi-port USB-C adapter'),
  ('Cat6 Ethernet Cable 10ft', 'NET-CAT6-10', '8801234567898', 5, 4, 156, 30, 3.50, 8.99, 'pcs', 'Shielded gigabit ethernet cable'),
  ('Stapler Heavy Duty', 'OFF-STP-HD', '8801234567899', 2, 2, 42, 10, 8.50, 14.99, 'pcs', 'Up to 100 sheets capacity'),
  ('Mechanical Keyboard RGB', 'KBD-MECH-RGB', '8801234567900', 1, 1, 2, 10, 75.00, 129.00, 'pcs', 'Hot-swappable mechanical keyboard');
