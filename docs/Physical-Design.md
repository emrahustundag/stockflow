# 5. Physical Design

## 5.1 Final Tables (Relations) with Constraints

The database is implemented in **PostgreSQL 16**. Below is the DDL for all relations with their primary keys, foreign keys, and check constraints.

### users
```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(150) NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'staff'
                CHECK (role IN ('admin','manager','staff')),
  active        BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

### categories
```sql
CREATE TABLE categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### suppliers
```sql
CREATE TABLE suppliers (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  contact_name VARCHAR(150),
  email        VARCHAR(150),
  phone        VARCHAR(50),
  address      TEXT,
  tax_id       VARCHAR(50),
  notes        TEXT,
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### customers
```sql
CREATE TABLE customers (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  contact_name VARCHAR(150),
  email        VARCHAR(150),
  phone        VARCHAR(50),
  address      TEXT,
  tax_id       VARCHAR(50),
  notes        TEXT,
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### products
```sql
CREATE TABLE products (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  sku          VARCHAR(100) UNIQUE,
  barcode      VARCHAR(100),
  category_id  INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  supplier_id  INTEGER REFERENCES suppliers(id)  ON DELETE SET NULL,
  quantity     INTEGER NOT NULL DEFAULT 0,
  min_quantity INTEGER NOT NULL DEFAULT 5,
  cost_price   NUMERIC(10,2) NOT NULL DEFAULT 0,
  unit_price   NUMERIC(10,2) NOT NULL DEFAULT 0,
  unit         VARCHAR(50) DEFAULT 'pcs',
  description  TEXT,
  active       BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMP DEFAULT NOW(),
  updated_at   TIMESTAMP DEFAULT NOW()
);
```

### sales (and sale_items)
```sql
CREATE TABLE sales (
  id             SERIAL PRIMARY KEY,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id    INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  subtotal       NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax            NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount       NUMERIC(12,2) NOT NULL DEFAULT 0,
  total          NUMERIC(12,2) NOT NULL DEFAULT 0,
  status         VARCHAR(20) NOT NULL DEFAULT 'completed'
                 CHECK (status IN ('pending','completed','cancelled')),
  user_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE sale_items (
  id         SERIAL PRIMARY KEY,
  sale_id    INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  total      NUMERIC(12,2) NOT NULL
);
```

### purchases (and purchase_items)
```sql
CREATE TABLE purchases (
  id               SERIAL PRIMARY KEY,
  reference_number VARCHAR(50) UNIQUE NOT NULL,
  supplier_id      INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
  subtotal         NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax              NUMERIC(12,2) NOT NULL DEFAULT 0,
  total            NUMERIC(12,2) NOT NULL DEFAULT 0,
  status           VARCHAR(20) DEFAULT 'received'
                   CHECK (status IN ('pending','received','cancelled')),
  user_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at       TIMESTAMP DEFAULT NOW()
);

CREATE TABLE purchase_items (
  id          SERIAL PRIMARY KEY,
  purchase_id INTEGER NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  quantity    INTEGER NOT NULL,
  unit_cost   NUMERIC(10,2) NOT NULL,
  total       NUMERIC(12,2) NOT NULL
);
```

### stock_movements
```sql
CREATE TABLE stock_movements (
  id             SERIAL PRIMARY KEY,
  product_id     INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type           VARCHAR(20) NOT NULL
                 CHECK (type IN ('in','out','adjustment')),
  quantity       INTEGER NOT NULL,
  reference_type VARCHAR(20),
  reference_id   INTEGER,
  note           TEXT,
  user_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMP DEFAULT NOW()
);
```

### activity_log
```sql
CREATE TABLE activity_log (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action      VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50),
  entity_id   INTEGER,
  details     TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### Indexes (for query performance)
```sql
CREATE INDEX idx_products_sku       ON products(sku);
CREATE INDEX idx_products_category  ON products(category_id);
CREATE INDEX idx_movements_product  ON stock_movements(product_id);
CREATE INDEX idx_movements_created  ON stock_movements(created_at DESC);
CREATE INDEX idx_sales_created      ON sales(created_at DESC);
CREATE INDEX idx_sales_customer     ON sales(customer_id);
CREATE INDEX idx_purchases_supplier ON purchases(supplier_id);
```

---

## 5.2 Data Loading

Each table has been populated with sample data (≥3 records per table):

| Table | Records |
|-------|---------|
| users           | 1 (admin) |
| categories      | 5 |
| suppliers       | 4 |
| customers       | 4 |
| products        | 11+ |
| sales / sale_items         | dynamic (created at runtime) |
| purchases / purchase_items | dynamic |
| stock_movements | dynamic |
| activity_log    | dynamic |

Example insert:
```sql
INSERT INTO products (name, sku, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit)
VALUES ('Dell Latitude 5540 Laptop', 'DLL-LAT-5540', 4, 1, 24, 5, 980.00, 1299.99, 'pcs');
```

---

## 5.3 Query Design

Three meaningful queries demonstrating the key SQL features required.

### Query 1 — Multi-table JOIN
**Goal:** List all products with their category and supplier names, including a derived stock status.

```sql
SELECT 
    p.name AS product,
    p.sku,
    c.name AS category,
    s.name AS supplier,
    p.quantity,
    CASE 
        WHEN p.quantity = 0 THEN 'Out of stock'
        WHEN p.quantity <= p.min_quantity THEN 'Low stock'
        ELSE 'In stock'
    END AS status
FROM products p
INNER JOIN categories c ON p.category_id = c.id
INNER JOIN suppliers  s ON p.supplier_id = s.id
ORDER BY p.quantity ASC;
```

**Result:**
```
 product                          | sku            | category    | supplier                 | quantity | status
----------------------------------+----------------+-------------+--------------------------+----------+-----------
 Mechanical Keyboard RGB          | KBD-MECH-RGB   | Electronics | TechWorld Distribution   |        2 | Low stock
 USB-C Hub 7-in-1                 | USB-HUB-7      | Electronics | TechWorld Distribution   |        3 | Low stock
 Herman Miller Aeron Chair        | HM-AERON-B     | Furniture   | NorthStar Furniture Ltd. |        6 | In stock
 Standing Desk 60x30              | DSK-STAND-60   | Furniture   | NorthStar Furniture Ltd. |        9 | In stock
 Cisco Catalyst 9200 Switch       | CSC-CAT-9200   | Networking  | PrimeNet Components      |       12 | In stock
 Steelcase Series 1 Office Chair  | STC-S1-CHR-BLK | Furniture   | NorthStar Furniture Ltd. |       15 | In stock
```

**Explanation:** Two `INNER JOIN`s connect three tables (`products`, `categories`, `suppliers`). A `CASE` expression converts numeric stock levels into a human-readable status. Useful for store managers to spot reorder needs.

---

### Query 2 — GROUP BY with ORDER BY
**Goal:** Compute total inventory value per category and rank categories by capital tied up in stock.

```sql
SELECT 
    c.name AS category,
    COUNT(p.id) AS product_count,
    SUM(p.quantity) AS total_units,
    ROUND(SUM(p.quantity * p.cost_price)::numeric, 2) AS inventory_value
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.id, c.name
HAVING COUNT(p.id) > 0
ORDER BY inventory_value DESC;
```

**Result:**
```
 category          | product_count | total_units | inventory_value
-------------------+---------------+-------------+-----------------
 Networking        |             2 |         156 |        29304.00
 Computer Hardware |             1 |          24 |        23520.00
 Electronics       |             4 |         127 |        14446.00
 Furniture         |             3 |          30 |        13920.00
 Office Supplies   |             2 |         405 |         2410.50
```

**Explanation:** `GROUP BY` aggregates products by their category. `COUNT`, `SUM`, and `ROUND` are aggregate/numeric functions. `HAVING` filters out categories with no products, while `ORDER BY ... DESC` ranks categories by total inventory value. This is a classic financial-reporting pattern.

---

### Query 3 — Subquery
**Goal:** Find products whose price is **above the overall average price** of all products in the catalog.

```sql
SELECT 
    name,
    sku,
    unit_price,
    (SELECT ROUND(AVG(unit_price)::numeric, 2) FROM products) AS avg_price
FROM products
WHERE unit_price > (SELECT AVG(unit_price) FROM products)
ORDER BY unit_price DESC;
```

**Result:**
```
 name                       | sku          | unit_price | avg_price
----------------------------+--------------+------------+-----------
 Cisco Catalyst 9200 Switch | CSC-CAT-9200 |    3199.00 |    636.83
 Herman Miller Aeron Chair  | HM-AERON-B   |    1395.00 |    636.83
 Dell Latitude 5540 Laptop  | DLL-LAT-5540 |    1299.99 |    636.83
```

**Explanation:** The query uses a **scalar subquery** in two places:
1. In the `WHERE` clause to compute the average price as a comparison threshold.
2. In the `SELECT` clause to display this average alongside each row for context.

This pattern identifies high-priced/premium items — useful for pricing analysis or promotional decisions.
