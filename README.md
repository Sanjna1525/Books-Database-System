# 📖 BookVault — Book Store Management System

A full-featured book store management system built with **React + SQL.js (SQLite in the browser)**. No backend, no installation of any database required.

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Start development server
```bash
npm run dev
```

### 3. Open in browser
```
http://localhost:5173
```

### 4. Build for production
```bash
npm run build
```

---

## 📁 Project Structure

```
bookvault/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite configuration
├── package.json
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Root component + routing
    ├── index.css               # Global styles & design tokens
    │
    ├── context/
    │   ├── DBContext.jsx       # SQL.js database hook & seed data
    │   └── ToastContext.jsx    # Toast notification system
    │
    ├── utils/
    │   └── helpers.js          # Formatting, constants, utilities
    │
    ├── components/
    │   ├── Sidebar.jsx         # Navigation sidebar
    │   └── Topbar.jsx          # Top header bar
    │
    └── pages/
        ├── Dashboard.jsx       # KPIs, charts, recent orders
        ├── Orders.jsx          # Order management + new order cart
        ├── Inventory.jsx       # Book catalogue management
        ├── Customers.jsx       # Customer CRM + profile panel
        ├── Analytics.jsx       # Charts & data insights
        └── Reports.jsx         # Executive reports & reorder alerts
```

---

## ✨ Features

| Module | Features |
|---|---|
| **Dashboard** | Revenue KPIs, monthly bar chart, genre doughnut, top books, low-stock alerts, recent orders |
| **Orders** | Create orders with multi-book cart, auto stock deduction, status updates, order detail panel |
| **Inventory** | Add/edit/delete books, genre filter, search, margin %, low stock badges |
| **Customers** | CRM with tier system (Bronze→Platinum), profile panel, order history |
| **Analytics** | 4 Chart.js charts — genre revenue, order status, top customers, revenue vs cost |
| **Reports** | Executive summary, inventory value, reorder list, genre breakdown, revenue by city |

---

## 🗄️ Database

Uses **SQL.js** — SQLite compiled to WebAssembly — running entirely in the browser.

- **No server required**
- **No installation** of PostgreSQL, MySQL, or any DB
- Data lives in memory during the session (refreshing resets to seed data)
- To persist data across sessions, you can export the DB with `db.export()` and store it in `localStorage`

### Tables
- `books` — catalogue with pricing, stock, genre
- `customers` — CRM data
- `orders` — order headers with status & totals
- `order_items` — line items linking orders ↔ books

---

## 🛠️ Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool & dev server |
| SQL.js 1.10 | SQLite in WebAssembly |
| Chart.js 4 | Analytics charts |
| Google Fonts | Playfair Display + DM Sans |

---

## 💡 Extending

**Add persistent storage:**
```js
// Save DB to localStorage
const data = db.export()
localStorage.setItem('bookvault-db', JSON.stringify(Array.from(data)))

// Load DB from localStorage
const saved = localStorage.getItem('bookvault-db')
if (saved) {
  const buf = new Uint8Array(JSON.parse(saved))
  const database = new SQL.Database(buf)
}
```

**Switch to a real backend:**
Replace the `useDB` hook in `src/context/DBContext.jsx` with API calls to any backend (Node/Express, FastAPI, Django, etc.) using the same `query`, `run`, `one` interface.
