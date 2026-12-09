# InvenTrack

A clean, modern **Inventory Management Web Application** designed for small businesses to track stock, manage products and suppliers, record purchases and sales, and monitor business performance across desktop and mobile devices.

---

## Features

- **Dashboard Overview**: Real-time summary cards (Total Items, Stock Value, Low-Stock Count, Today's Sales), monthly sales trend chart, stock-by-category chart, low-stock alerts with one-click restocking, and recent transactions.
- **Inventory & Products**: Searchable, filterable, sortable, and paginated tables that automatically switch to card layouts on mobile screens; stock status badges (*In Stock*, *Low Stock*, *Out of Stock*); CSV export; and grouped Add/Edit product forms with inline validation, SKU auto-generation, and optional thumbnail previews.
- **Purchases & Stock Adjustments**: Multi-line-item purchase/restock entry with supplier selection, auto-calculated totals, printable purchase slips, and instant stock adjustments (`add`/`remove`) with reason logging.
- **Sales & Printable Invoices**: Fast multi-line-item sales entry with live stock checks, customer autocomplete, auto-calculated totals, and a print-ready invoice view (`window.print()`).
- **Suppliers & Customers**: Full supplier CRUD cards (add, edit, delete, filter by category) and a customer summary view aggregated from sales history with quick repeat-sale actions.
- **Reports & Analytics**: Date-range filters, Chart.js revenue trends, category breakdown, top-selling products, inventory valuation, and Excel (`.xls`) / PDF print exports.
- **Modern UX & Theming**:
  - Light and Dark mode powered by CSS custom properties (`theme.css`)
  - Reusable UI components (`components.js`: Button, Card, Table, Badge, Modal, Input, Pagination, EmptyState, Skeletons, ConfirmDialog, Toast)
  - Multi-user data isolation (`user_id` scoping per account)
  - Responsive sidebar drawer + mobile bottom navigation bar
  - Global search popover, Quick Add menu, and accessible keyboard/focus support

---

## Tech Stack

- **Backend**: PHP (PDO) + MySQL
- **Frontend**: HTML5, CSS3 (`theme.css` + `style.css`), Vanilla JavaScript (`components.js` + `app.js`)
- **Libraries**: [Chart.js](https://www.chartjs.org/) (v4.4.0), [Lucide Icons](https://lucide.dev/), Inter font

---

## Project Structure

```text
inventory-management/
├── index.php            # Main application shell, pages, and modals
├── theme.css            # Light & Dark mode CSS design tokens
├── style.css            # Responsive layout, components, and print styles
├── components.js        # Reusable UI component helpers (window.UI)
├── app.js               # Frontend state, routing, charts, and API integration
├── schema.sql           # MySQL database schema and default admin seed
├── verify_system.php    # System, DB, and table verification utility
├── start.php            # Landing / quick-launch page
├── SETUP_GUIDE.md       # Detailed setup and troubleshooting guide
└── api/
    ├── db.php           # PDO MySQL connection and JSON/CORS helpers
    ├── auth.php         # Login and registration endpoints
    ├── dashboard.php    # KPIs, chart data, low-stock & recent sales
    ├── products.php     # Products CRUD (GET, POST, PUT, DELETE)
    ├── inventory.php    # Stock adjustment endpoint (add/remove)
    ├── sales.php        # Sales listing and recording (with stock deduction)
    ├── suppliers.php    # Suppliers CRUD (GET, POST, PUT, DELETE)
    ├── setup.php        # Database initialization endpoint
    └── status.php       # Database & table health check
```

---

## Setup & Installation

### Requirements
- PHP 7.0+ (with `pdo`, `pdo_mysql`, `json` extensions)
- MySQL 5.7+ / MariaDB
- XAMPP (or any local Apache/PHP + MySQL environment)

### Installation Steps
1. **Clone the repository** into your web server root (e.g., `htdocs`):
   ```bash
   git clone https://github.com/mdanishkhatri768-cloud/InvenTrack.git
   ```
2. **Start Apache and MySQL** in XAMPP.
3. **Create and initialize the database**:
   - Create a database named `inventory_system` in phpMyAdmin (`http://localhost/phpmyadmin`) and import `schema.sql`, **or**
   - Open `verify_system.php` / call `api/setup.php` to verify and initialize the tables.
   - Check `api/db.php` if your MySQL host, username, or password differs from XAMPP defaults (`127.0.0.1`, `root`, empty password).
4. **Open the app** in your browser (e.g. `http://localhost/InvenTrack/`).

### Default Admin Credentials
- **Username**: `admin`
- **Password**: `admin123`

---

## API Overview

All data endpoints scope queries by the authenticated user via `X-User-Id` and `X-User-Role` headers:

| Endpoint | Methods | Description |
| --- | --- | --- |
| `api/auth.php?action=login\|register` | `POST` | Authenticate or register a user |
| `api/dashboard.php` | `GET` | Fetch KPIs, charts, low-stock items, and recent sales |
| `api/products.php` | `GET, POST, PUT, DELETE` | Manage product catalog |
| `api/inventory.php` | `POST` | Add or deduct stock and log adjustments |
| `api/sales.php` | `GET, POST` | List sales and record new sales (deducts stock) |
| `api/suppliers.php` | `GET, POST, PUT, DELETE` | Manage suppliers |
| `api/status.php` | `GET` | Check database connection and table counts |
