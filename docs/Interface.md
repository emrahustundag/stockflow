# 6. Interface

## 6.1 Overview

A full-stack web interface was developed to interact with the database. The interface supports all required **Insert**, **Update**, and **Delete** operations across every entity, with a modern, responsive design suitable for real-world deployment.

### Technology Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, React Router, Axios |
| Backend  | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Auth     | JSON Web Tokens (JWT), bcrypt password hashing |
| Styling  | Custom CSS (inline + global), responsive layout |

### Architecture

```
┌──────────────┐    HTTP/JSON     ┌──────────────┐    SQL      ┌──────────────┐
│   React UI   │ ───────────────► │  Express API │ ──────────► │  PostgreSQL  │
│ (port 3000)  │ ◄─────────────── │ (port 5001)  │ ◄────────── │  (port 5432) │
└──────────────┘                  └──────────────┘             └──────────────┘
```

The frontend is a Single-Page Application that communicates with the REST API through JSON. The API authenticates each request using a JWT bearer token and uses parameterized SQL queries (preventing SQL injection).

---

## 6.2 Authentication

The system requires login. Passwords are hashed with bcrypt; sessions are issued as 7-day JWT tokens.

> **[Screenshot 1: Login screen — `/login` page]**

---

## 6.3 Dashboard

The dashboard provides a real-time overview of key metrics:
- Sales this month / today
- Total inventory value
- Low-stock alerts
- A 7-day sales bar chart
- Top-selling products
- Most recent invoices

> **[Screenshot 2: Dashboard with KPI cards and chart]**

---

## 6.4 CRUD Operations

The interface implements **Create / Read / Update / Delete** for all major entities.

### 6.4.1 Insert (Create)

Each module has a "+ New" button that opens a modal form. Required fields are validated client-side; on submit, the data is sent to the API and inserted into PostgreSQL.

> **[Screenshot 3: New Product modal — filled in with example data]**

> **[Screenshot 4: Product appears in the list table immediately after save]**

### 6.4.2 Update

Each row in the data tables has an "Edit" button. Clicking it pre-fills the same modal form with existing values. Changes are saved with `UPDATE ... WHERE id=$1`.

> **[Screenshot 5: Edit Product modal showing pre-filled data]**

### 6.4.3 Delete

Each row has a "Delete" button which prompts a confirmation dialog. On confirm, the record is removed (with `ON DELETE CASCADE` propagating to dependent rows).

> **[Screenshot 6: Delete confirmation dialog]**

---

## 6.5 Module Coverage

The interface provides Insert/Update/Delete operations for all entities:

| Module           | Insert | Update | Delete | Notes |
|------------------|:------:|:------:|:------:|-------|
| Products         |   ✓    |   ✓    |   ✓    | With category and supplier dropdowns |
| Categories       |   ✓    |   ✓    |   ✓    | Card-based UI |
| Suppliers        |   ✓    |   ✓    |   ✓    | Contact details management |
| Customers        |   ✓    |   ✓    |   ✓    | Contact details management |
| Sales            |   ✓    |   —    |   —    | Multi-line invoice with items, tax, discount |
| Purchase Orders  |   ✓    |   —    |   —    | Multi-line PO from suppliers |
| Stock Movements  | (auto) |   —    |   —    | Generated automatically from sales/purchases |
| Activity Log     | (auto) |   —    |   —    | Generated automatically from every action |

> **[Screenshot 7: Products list with multiple rows showing Edit/Delete buttons]**
> **[Screenshot 8: New Sale modal with line items]**
> **[Screenshot 9: Customers/Suppliers list]**

---

## 6.6 Live Database Verification

To demonstrate that the interface is connected to a real database, every CRUD operation can be verified directly in the PostgreSQL database via TablePlus (or any SQL client). When a product is added through the UI, a corresponding `INSERT` is executed; the row appears immediately in the `products` table.

> **[Screenshot 10: TablePlus showing the newly inserted product row in `products` table]**
> **[Screenshot 11: TablePlus showing the corresponding entry in `activity_log` table]**

---

## 6.7 Transaction Safety

Sales and purchases are wrapped in database transactions (`BEGIN ... COMMIT` / `ROLLBACK`) to guarantee atomicity. For a single sale, three tables are updated together:

1. A new row in `sales`
2. One or more rows in `sale_items`
3. The `quantity` of each `products` row is decremented
4. A `stock_movements` row of type `out` is created

If any step fails (e.g., insufficient stock), the entire transaction is rolled back so the database remains consistent.
