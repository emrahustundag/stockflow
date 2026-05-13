# 📦 StockFlow

> A modern, full-stack inventory management platform with sales, purchases, customers, suppliers, and comprehensive audit logging.

Built with **React**, **Node.js/Express**, and **PostgreSQL**.

![Stack](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react)
![Stack](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)
![Stack](https://img.shields.io/badge/Database-PostgreSQL-336791?logo=postgresql)
![Auth](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens)

---

## ✨ Features

- 🔐 **Authentication** — JWT-based login with bcrypt password hashing, role support (admin / manager / staff)
- 📦 **Product catalog** — SKU, barcode, category & supplier links, stock tracking
- 💰 **Sales (POS)** — Multi-line invoices with tax, discount, automatic stock deduction
- 🛒 **Purchase orders** — Receive inventory from suppliers, auto-update cost prices
- 👥 **Customer & supplier management** — Full CRUD with contact details
- 🏷️ **Categories** — Organize products hierarchically
- 🔄 **Stock movement ledger** — Every quantity change tracked with reference & user
- 📊 **Dashboard** — KPIs, 7-day sales chart, top products, low-stock alerts
- 🔍 **Audit log** — Every create/update/delete action recorded with full user attribution
- ⚙️ **Transactional integrity** — Sales/purchases wrapped in DB transactions

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Auth | JWT, bcryptjs |
| Styling | Custom CSS-in-JS |

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm

### 1. Clone the repo
```bash
git clone https://github.com/emrahustundag/stockflow.git
cd stockflow
```

### 2. Set up the database
```bash
createdb stock_db
psql stock_db < backend/src/db/database_dump.sql
```
> This restores the full demo database including sample products, categories, suppliers, customers, and an admin user.

### 3. Configure backend
```bash
cd backend
cp .env.example .env   # then edit values
npm install
node server.js
```

Create a `.env` file in `backend/`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=stock_db
DB_USER=your_postgres_user
DB_PASSWORD=
PORT=5001
JWT_SECRET=replace_with_a_long_random_string
```

### 4. Start frontend
```bash
cd ../frontend
npm install
npm start
```

Open **http://localhost:3000**

### Demo credentials
- **Email:** `admin@stockflow.com`
- **Password:** `admin123`

---

## 🗂 Project Structure

```
stockflow/
├── backend/
│   ├── server.js
│   └── src/
│       ├── db/
│       │   ├── pool.js              # PostgreSQL connection pool
│       │   ├── schema.sql           # Table definitions + constraints
│       │   ├── seed.sql             # Sample seed data
│       │   └── database_dump.sql    # Full DB dump (data included)
│       ├── middleware/
│       │   ├── auth.js              # JWT verification
│       │   └── activity.js          # Audit logger
│       └── routes/
│           ├── auth.js              # /api/auth/login, /register
│           ├── dashboard.js         # /api/dashboard
│           ├── products.js          # CRUD
│           ├── categories.js        # CRUD
│           ├── suppliers.js         # CRUD
│           ├── customers.js         # CRUD
│           ├── sales.js             # Transactional create
│           ├── purchases.js         # Transactional create
│           └── movements.js         # Stock movement ledger
└── frontend/
    └── src/
        ├── App.js                   # Router + protected routes
        ├── auth.js                  # Auth context
        ├── theme.js                 # Design tokens & shared UI
        ├── api/index.js             # Axios client + interceptors
        ├── components/
        │   ├── Layout.js            # Sidebar + main content
        │   └── ContactPage.js       # Shared customer/supplier list
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Products.js
            ├── Categories.js
            ├── Sales.js
            ├── Purchases.js
            ├── Customers.js
            ├── Suppliers.js
            └── Movements.js
```

---

## 🗄 Database Schema

12 tables with full referential integrity:

| Table | Purpose |
|-------|---------|
| `users` | Authentication + roles |
| `categories` | Product categorization |
| `suppliers` | Vendor accounts |
| `customers` | Customer accounts |
| `products` | Inventory items (SKU, barcode, prices, stock) |
| `sales` / `sale_items` | Sales invoices with line items |
| `purchases` / `purchase_items` | Purchase orders with line items |
| `stock_movements` | Append-only inventory ledger |
| `activity_log` | System-wide audit trail |

All foreign keys use `ON DELETE SET NULL` or `ON DELETE CASCADE` as appropriate. Sales and purchases are wrapped in `BEGIN ... COMMIT` transactions to guarantee atomicity across multiple tables.

---

## 📡 API Overview

All endpoints (except `/auth/*`) require a `Bearer <token>` JWT in the Authorization header.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/auth/register` | Create user |
| POST   | `/api/auth/login`    | Get JWT token |
| GET    | `/api/dashboard`     | KPI summary |
| GET/POST/PUT/DELETE | `/api/products`     | Product CRUD |
| GET/POST/PUT/DELETE | `/api/categories`   | Category CRUD |
| GET/POST/PUT/DELETE | `/api/suppliers`    | Supplier CRUD |
| GET/POST/PUT/DELETE | `/api/customers`    | Customer CRUD |
| GET/POST | `/api/sales`     | Sales (create with line items) |
| GET/POST | `/api/purchases` | Purchase orders |
| GET/POST | `/api/movements` | Stock movements |

---

## 🎓 Academic Context

This project was developed for **CMPE341 – Database Design and Management** as a practical demonstration of:

- Conceptual modeling with ER/EER diagrams
- Mapping to relational logical model with PKs / FKs
- Physical implementation with constraints, indexes, and triggers
- Complex SQL: multi-table JOINs, GROUP BY / HAVING, subqueries
- Full CRUD interface bound to a live database
- Transactional integrity and audit logging

---

## 📄 License

This project is open for educational use.
