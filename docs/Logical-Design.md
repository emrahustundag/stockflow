# 4. Logical Design

## 4.1 Mapping of Entities and Relationships

The conceptual ER model is mapped to the relational logical model. Primary keys are **bold and underlined**, foreign keys are marked with an asterisk (*). Each table is followed by its referential constraints.

---

### 1. USER

Stores authentication and identity information for all system users.

**USER**(<u>**UserID**</u>, Email, PasswordHash, Name, Role, Active, CreatedAt)

- Constraints: `Email` is UNIQUE; `Role` ∈ {admin, manager, staff}

---

### 2. ADMIN, MANAGER, STAFF (Specialization)

Since the specialization is **disjoint and total** (every user is exactly one role), the three subclasses inherit from USER and share its primary key.

**ADMIN**(<u>**UserID**</u>*)
&nbsp;&nbsp;&nbsp;&nbsp;FK: UserID → USER(UserID)

**MANAGER**(<u>**UserID**</u>*)
&nbsp;&nbsp;&nbsp;&nbsp;FK: UserID → USER(UserID)

**STAFF**(<u>**UserID**</u>*)
&nbsp;&nbsp;&nbsp;&nbsp;FK: UserID → USER(UserID)

---

### 3. CATEGORY

**CATEGORY**(<u>**CategoryID**</u>, Name, Description, CreatedAt)

- Constraints: `Name` is UNIQUE

---

### 4. SUPPLIER

**SUPPLIER**(<u>**SupplierID**</u>, Name, ContactName, Email, Phone, Address, TaxID, Notes, CreatedAt)

---

### 5. CUSTOMER

**CUSTOMER**(<u>**CustomerID**</u>, Name, ContactName, Email, Phone, Address, TaxID, Notes, CreatedAt)

---

### 6. PRODUCT

Each product belongs to one category and is supplied by one primary supplier.

**PRODUCT**(<u>**ProductID**</u>, Name, SKU, Barcode, Quantity, MinQuantity, CostPrice, UnitPrice, Unit, Description, Active, CategoryID*, SupplierID*, CreatedAt, UpdatedAt)

- Foreign keys:
  - CategoryID → CATEGORY(CategoryID)  *(ON DELETE SET NULL)*
  - SupplierID → SUPPLIER(SupplierID)  *(ON DELETE SET NULL)*
- Constraints: `SKU` is UNIQUE

---

### 7. SALE

Represents a sales invoice header for a customer transaction.

**SALE**(<u>**SaleID**</u>, InvoiceNumber, Subtotal, Tax, Discount, Total, Status, Notes, CustomerID*, UserID*, CreatedAt)

- Foreign keys:
  - CustomerID → CUSTOMER(CustomerID)  *(ON DELETE SET NULL)*
  - UserID → USER(UserID)  *(ON DELETE SET NULL)*
- Constraints: `InvoiceNumber` is UNIQUE; `Status` ∈ {pending, completed, cancelled}

---

### 8. SALE_ITEM (Weak Entity)

Resolves the M:N relationship between SALE and PRODUCT. Each line stores the price/quantity at time of sale (historical accuracy).

**SALE_ITEM**(<u>**ItemID**</u>, SaleID*, ProductID*, Quantity, UnitPrice, LineTotal)

- Foreign keys:
  - SaleID → SALE(SaleID)  *(ON DELETE CASCADE)*
  - ProductID → PRODUCT(ProductID)

---

### 9. PURCHASE

Represents a purchase order received from a supplier.

**PURCHASE**(<u>**PurchaseID**</u>, ReferenceNumber, Subtotal, Tax, Total, Status, Notes, SupplierID*, UserID*, CreatedAt)

- Foreign keys:
  - SupplierID → SUPPLIER(SupplierID)  *(ON DELETE SET NULL)*
  - UserID → USER(UserID)  *(ON DELETE SET NULL)*
- Constraints: `ReferenceNumber` is UNIQUE; `Status` ∈ {pending, received, cancelled}

---

### 10. PURCHASE_ITEM (Weak Entity)

Resolves the M:N relationship between PURCHASE and PRODUCT.

**PURCHASE_ITEM**(<u>**ItemID**</u>, PurchaseID*, ProductID*, Quantity, UnitCost, LineTotal)

- Foreign keys:
  - PurchaseID → PURCHASE(PurchaseID)  *(ON DELETE CASCADE)*
  - ProductID → PRODUCT(ProductID)

---

### 11. STOCK_MOVEMENT

Audit ledger for every inventory change (sale, purchase, manual adjustment).

**STOCK_MOVEMENT**(<u>**MovementID**</u>, Type, Quantity, ReferenceType, ReferenceID, Note, ProductID*, UserID*, CreatedAt)

- Foreign keys:
  - ProductID → PRODUCT(ProductID)  *(ON DELETE CASCADE)*
  - UserID → USER(UserID)  *(ON DELETE SET NULL)*
- Constraints: `Type` ∈ {in, out, adjustment}

---

### 12. ACTIVITY_LOG

System-wide audit log capturing every create / update / delete action with full user attribution.

**ACTIVITY_LOG**(<u>**LogID**</u>, Action, EntityType, EntityID, Details, UserID*, CreatedAt)

- Foreign keys:
  - UserID → USER(UserID)  *(ON DELETE SET NULL)*

---

## 4.2 Summary of Relationships

| # | Parent Table | Child Table | Relationship Type | Cardinality |
|---|--------------|-------------|-------------------|-------------|
| 1 | USER     | ADMIN / MANAGER / STAFF | Specialization (disjoint, total) | 1:1 |
| 2 | CATEGORY | PRODUCT          | classifies            | 1:N |
| 3 | SUPPLIER | PRODUCT          | supplies              | 1:N |
| 4 | SUPPLIER | PURCHASE         | fulfills              | 1:N |
| 5 | CUSTOMER | SALE             | places                | 1:N |
| 6 | SALE     | SALE_ITEM        | contains (weak)       | 1:N |
| 7 | PRODUCT  | SALE_ITEM        | included in           | 1:N |
| 8 | PURCHASE | PURCHASE_ITEM    | contains (weak)       | 1:N |
| 9 | PRODUCT  | PURCHASE_ITEM    | included in           | 1:N |
| 10 | PRODUCT | STOCK_MOVEMENT   | tracks                | 1:N |
| 11 | USER    | SALE             | creates               | 1:N |
| 12 | USER    | PURCHASE         | authorizes            | 1:N |
| 13 | USER    | STOCK_MOVEMENT   | performs              | 1:N |
| 14 | USER    | ACTIVITY_LOG     | generates             | 1:N |

---

## 4.3 Normalization

All relations are in **Third Normal Form (3NF)**:

- **1NF:** All attributes are atomic; no repeating groups (line items are stored in separate weak-entity tables instead of arrays).
- **2NF:** Every non-key attribute fully depends on the entire primary key (the weak entities `SALE_ITEM` and `PURCHASE_ITEM` use surrogate primary keys to avoid partial dependencies).
- **3NF:** No transitive dependencies. Reference data (category names, supplier names) is stored only in the parent table and joined when needed.
