# StockFlow — Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SALES : creates
    USERS ||--o{ PURCHASES : creates
    USERS ||--o{ STOCK_MOVEMENTS : performs
    USERS ||--o{ ACTIVITY_LOG : generates

    CATEGORIES ||--o{ PRODUCTS : classifies
    SUPPLIERS  ||--o{ PRODUCTS : supplies
    SUPPLIERS  ||--o{ PURCHASES : receives_orders_from
    CUSTOMERS  ||--o{ SALES : places

    PRODUCTS ||--o{ SALE_ITEMS : "sold as"
    PRODUCTS ||--o{ PURCHASE_ITEMS : "bought as"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "tracked by"

    SALES ||--|{ SALE_ITEMS : contains
    PURCHASES ||--|{ PURCHASE_ITEMS : contains

    USERS {
        int id PK
        string email UK
        string password_hash
        string name
        string role "admin|manager|staff"
        bool active
        timestamp created_at
    }

    CATEGORIES {
        int id PK
        string name UK
        text description
        timestamp created_at
    }

    SUPPLIERS {
        int id PK
        string name
        string contact_name
        string email
        string phone
        text address
        string tax_id
        text notes
        timestamp created_at
    }

    CUSTOMERS {
        int id PK
        string name
        string contact_name
        string email
        string phone
        text address
        string tax_id
        text notes
        timestamp created_at
    }

    PRODUCTS {
        int id PK
        string name
        string sku UK
        string barcode
        int category_id FK
        int supplier_id FK
        int quantity
        int min_quantity
        decimal cost_price
        decimal unit_price
        string unit
        text description
        bool active
        timestamp created_at
        timestamp updated_at
    }

    STOCK_MOVEMENTS {
        int id PK
        int product_id FK
        string type "in|out|adjustment"
        int quantity
        string reference_type "sale|purchase|manual"
        int reference_id
        text note
        int user_id FK
        timestamp created_at
    }

    SALES {
        int id PK
        string invoice_number UK
        int customer_id FK
        decimal subtotal
        decimal tax
        decimal discount
        decimal total
        string status "pending|completed|cancelled"
        text notes
        int user_id FK
        timestamp created_at
    }

    SALE_ITEMS {
        int id PK
        int sale_id FK
        int product_id FK
        int quantity
        decimal unit_price
        decimal total
    }

    PURCHASES {
        int id PK
        string reference_number UK
        int supplier_id FK
        decimal subtotal
        decimal tax
        decimal total
        string status "pending|received|cancelled"
        text notes
        int user_id FK
        timestamp created_at
    }

    PURCHASE_ITEMS {
        int id PK
        int purchase_id FK
        int product_id FK
        int quantity
        decimal unit_cost
        decimal total
    }

    ACTIVITY_LOG {
        int id PK
        int user_id FK
        string action
        string entity_type
        int entity_id
        text details
        timestamp created_at
    }
```

## Cardinality Notation
- `||--o{` : one-to-many (parent has zero or many children)
- `||--|{` : one-to-many, mandatory (parent must have at least one child — e.g. a sale must have items)
- `PK` : Primary Key
- `FK` : Foreign Key
- `UK` : Unique Key

## Domain Groupings

### 🔐 Identity & Audit
- **users** → **activity_log** (one user generates many log entries)

### 📦 Catalog
- **categories** → **products** (1:N)
- **suppliers** → **products** (1:N — default supplier per product)

### 💰 Sales (Outflow)
- **customers** → **sales** → **sale_items** → **products**
- Each completed sale generates `stock_movements` of type `out`

### 🛒 Purchasing (Inflow)
- **suppliers** → **purchases** → **purchase_items** → **products**
- Each received purchase generates `stock_movements` of type `in`

### 🔄 Inventory Tracking
- **stock_movements** is the audit ledger — every quantity change references its source (`reference_type` + `reference_id`)
- The current `products.quantity` = sum of all movements (denormalized for speed)
