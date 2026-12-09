<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="InvenTrack – Inventory Management System for small businesses. Manage stock, products, purchases, sales, customers, and suppliers." />
  <title>InvenTrack – Inventory Management</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <script>
    // Apply saved theme before paint to prevent flash
    (function () {
      try {
        var saved = localStorage.getItem('inv_theme');
        if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="theme.css" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>

<!-- Auth Screen -->
<div class="auth-wrapper" id="authWrapper">
  <div class="auth-card">
    <div style="display:flex; justify-content:flex-end; margin-bottom:-12px;">
      <button type="button" class="icon-btn" id="authThemeToggle" title="Toggle light/dark mode" aria-label="Toggle theme">
        <i data-lucide="moon"></i>
      </button>
    </div>
    <div class="auth-header">
      <div class="logo-icon"><i data-lucide="box"></i></div>
      <h2>InvenTrack</h2>
      <p id="authSubtitle">Sign in to your account</p>
    </div>

    <!-- Login Form -->
    <form id="loginForm" class="auth-form active" novalidate>
      <div class="form-group">
        <label for="loginUsername">Username or Email <span class="req">*</span></label>
        <input type="text" id="loginUsername" required placeholder="admin" autocomplete="username" />
        <span class="field-error" id="loginUsername-error"></span>
      </div>
      <div class="form-group">
        <label for="loginPassword">Password <span class="req">*</span></label>
        <input type="password" id="loginPassword" required placeholder="••••••••" autocomplete="current-password" />
        <span class="field-error" id="loginPassword-error"></span>
      </div>
      <button type="submit" class="btn-primary full-width">Sign In</button>
      <div class="auth-switch">
        Don't have an account? <a href="#" id="showRegisterBtn">Register</a>
      </div>
    </form>

    <!-- Register Form -->
    <form id="registerForm" class="auth-form" novalidate>
      <div class="form-group">
        <label for="regName">Full Name <span class="req">*</span></label>
        <input type="text" id="regName" required placeholder="John Doe" autocomplete="name" />
        <span class="field-error" id="regName-error"></span>
      </div>
      <div class="form-group">
        <label for="regUsername">Username <span class="req">*</span></label>
        <input type="text" id="regUsername" required placeholder="johndoe" autocomplete="username" />
        <span class="field-error" id="regUsername-error"></span>
      </div>
      <div class="form-group">
        <label for="regEmail">Email <span class="req">*</span></label>
        <input type="email" id="regEmail" required placeholder="john@example.com" autocomplete="email" />
        <span class="field-error" id="regEmail-error"></span>
      </div>
      <div class="form-group">
        <label for="regPassword">Password <span class="req">*</span></label>
        <input type="password" id="regPassword" required placeholder="••••••••" autocomplete="new-password" />
        <span class="field-error" id="regPassword-error"></span>
      </div>
      <button type="submit" class="btn-primary full-width">Create Account</button>
      <div class="auth-switch">
        Already have an account? <a href="#" id="showLoginBtn">Sign In</a>
      </div>
    </form>
  </div>
</div>

<!-- Sidebar Backdrop (Mobile) -->
<div class="sidebar-backdrop" id="sidebarBackdrop"></div>

<!-- Sidebar -->
<aside class="sidebar" id="sidebar" aria-label="Main navigation">
  <div class="sidebar-logo">
    <div class="brand-wrap">
      <div class="logo-icon"><i data-lucide="box"></i></div>
      <span class="logo-text">InvenTrack</span>
    </div>
    <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Close navigation menu">
      <i data-lucide="x"></i>
    </button>
  </div>

  <nav class="sidebar-nav">
    <div class="nav-section-label">Overview</div>
    <a href="#" class="nav-item active" data-page="dashboard" id="nav-dashboard">
      <i data-lucide="layout-dashboard"></i><span>Dashboard</span>
    </a>

    <div class="nav-section-label">Stock &amp; Catalog</div>
    <a href="#" class="nav-item" data-page="inventory" id="nav-inventory">
      <i data-lucide="warehouse"></i><span>Inventory</span>
    </a>
    <a href="#" class="nav-item" data-page="products" id="nav-products">
      <i data-lucide="package"></i><span>Products</span>
    </a>

    <div class="nav-section-label">Transactions</div>
    <a href="#" class="nav-item" data-page="purchases" id="nav-purchases">
      <i data-lucide="shopping-bag"></i><span>Purchases</span>
    </a>
    <a href="#" class="nav-item" data-page="sales" id="nav-sales">
      <i data-lucide="shopping-cart"></i><span>Sales</span>
    </a>

    <div class="nav-section-label">Contacts &amp; Insights</div>
    <a href="#" class="nav-item" data-page="suppliers" id="nav-suppliers">
      <i data-lucide="truck"></i><span>Suppliers</span>
    </a>
    <a href="#" class="nav-item" data-page="customers" id="nav-customers">
      <i data-lucide="users"></i><span>Customers</span>
    </a>
    <a href="#" class="nav-item" data-page="reports" id="nav-reports">
      <i data-lucide="bar-chart-2"></i><span>Reports</span>
    </a>

    <div class="nav-section-label">System</div>
    <a href="#" class="nav-item" data-page="settings" id="nav-settings">
      <i data-lucide="settings"></i><span>Settings</span>
    </a>
  </nav>

  <div class="sidebar-footer">
    <div class="user-avatar">AK</div>
    <div class="user-info">
      <span class="user-name">Admin</span>
      <span class="user-role">Owner</span>
    </div>
    <button type="button" id="logoutBtn" title="Sign Out" aria-label="Sign Out">
      <i data-lucide="log-out" class="logout-icon"></i>
    </button>
  </div>
</aside>

<!-- Main Content -->
<div class="main-wrapper">
  <!-- Topbar -->
  <header class="topbar">
    <div class="topbar-left">
      <button type="button" class="menu-btn" id="menuBtn" aria-label="Open navigation menu">
        <i data-lucide="menu"></i>
      </button>
      <h1 class="page-title" id="pageTitle">Dashboard</h1>
    </div>

    <div class="topbar-right">
      <!-- Global Search -->
      <div class="search-wrapper">
        <div class="search-box">
          <i data-lucide="search"></i>
          <input type="search" placeholder="Search products, SKU, sales…" id="globalSearch" aria-label="Global search" autocomplete="off" />
        </div>
        <div class="global-search-popover" id="globalSearchResults" role="region" aria-label="Search results"></div>
      </div>

      <!-- Quick Add Dropdown -->
      <div class="dropdown-wrap">
        <button type="button" class="btn-primary ui-btn-sm" id="quickAddBtn" aria-haspopup="true" aria-expanded="false">
          <i data-lucide="plus"></i>
          <span class="quick-add-label">Quick Add</span>
          <i data-lucide="chevron-down" style="width:14px;height:14px;"></i>
        </button>
        <div class="dropdown-menu" id="quickAddMenu" role="menu">
          <button type="button" class="dropdown-item" data-quick="sale" role="menuitem">
            <i data-lucide="shopping-cart"></i> Record Sale
          </button>
          <button type="button" class="dropdown-item" data-quick="purchase" role="menuitem">
            <i data-lucide="shopping-bag"></i> Record Purchase / Restock
          </button>
          <button type="button" class="dropdown-item" data-quick="product" role="menuitem">
            <i data-lucide="package-plus"></i> Add New Product
          </button>
          <button type="button" class="dropdown-item" data-quick="supplier" role="menuitem">
            <i data-lucide="truck"></i> Add Supplier
          </button>
        </div>
      </div>

      <!-- Theme Toggle -->
      <button type="button" class="icon-btn" id="themeToggleBtn" title="Toggle light/dark mode" aria-label="Toggle light or dark mode">
        <i data-lucide="moon"></i>
      </button>

      <!-- Low Stock Notifications -->
      <div class="dropdown-wrap">
        <button type="button" class="icon-btn notif-btn" id="notifBtn" title="Low stock alerts" aria-label="Low stock alerts" aria-haspopup="true" aria-expanded="false">
          <i data-lucide="bell"></i>
          <span class="badge is-zero" id="notifBadge">0</span>
        </button>
        <div class="dropdown-menu" id="notifPopover" style="width:310px; padding:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <strong style="font-size:0.875rem;">Low Stock Alerts</strong>
            <a href="#" class="view-all" data-page="inventory" style="font-size:0.75rem;">View Inventory</a>
          </div>
          <div id="notifPopoverList" class="alert-list"></div>
        </div>
      </div>

      <!-- Profile Menu -->
      <div class="dropdown-wrap">
        <button type="button" class="profile-btn" id="profileMenuBtn" aria-haspopup="true" aria-expanded="false" aria-label="User menu">
          <div class="avatar-sm">AK</div>
          <i data-lucide="chevron-down"></i>
        </button>
        <div class="dropdown-menu" id="profileDropdown" role="menu">
          <div class="dropdown-header">
            <strong class="user-name">Admin</strong>
            <span class="user-role">Owner</span>
          </div>
          <button type="button" class="dropdown-item" data-nav="settings" role="menuitem">
            <i data-lucide="settings"></i> Settings
          </button>
          <button type="button" class="dropdown-item" id="profileThemeBtn" role="menuitem">
            <i data-lucide="sun-moon"></i> Switch Theme
          </button>
          <button type="button" class="dropdown-item danger" id="profileLogoutBtn" role="menuitem">
            <i data-lucide="log-out"></i> Sign Out
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Pages -->
  <main class="content" id="mainContent">

    <!-- ===== DASHBOARD ===== -->
    <section class="page active" id="page-dashboard">
      <div class="page-header-bar">
        <div>
          <h2>Business Overview</h2>
          <p>Monitor stock health, daily sales, and recent transactions at a glance.</p>
        </div>
        <div class="quick-strip-actions">
          <button type="button" class="btn-outline" id="dashAddStockBtn"><i data-lucide="package-plus"></i> Add Stock</button>
          <button type="button" class="btn-primary" id="dashRecordSaleBtn"><i data-lucide="plus"></i> Record Sale</button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card" id="kpi-products">
          <div class="kpi-top">
            <div class="kpi-icon teal"><i data-lucide="package"></i></div>
            <span class="kpi-trend neutral" id="kpi-trend-products">Catalog</span>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Total Items</span>
            <span class="kpi-value" id="kpi-total-products">0</span>
            <span class="kpi-sub" id="kpi-total-units">0 units on hand</span>
          </div>
        </div>

        <div class="kpi-card" id="kpi-value-card">
          <div class="kpi-top">
            <div class="kpi-icon blue"><i data-lucide="wallet"></i></div>
            <span class="kpi-trend up" id="kpi-trend-revenue">On Hand</span>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Stock Value</span>
            <span class="kpi-value" id="kpi-stock-value">₹0.00</span>
            <span class="kpi-sub">Total revenue: <strong id="kpi-total-revenue">₹0.00</strong></span>
          </div>
        </div>

        <div class="kpi-card" id="kpi-stock">
          <div class="kpi-top">
            <div class="kpi-icon amber"><i data-lucide="alert-triangle"></i></div>
            <span class="kpi-trend down" id="kpi-trend-stock">Check Stock</span>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Low Stock Count</span>
            <span class="kpi-value" id="kpi-low-stock">0</span>
            <span class="kpi-sub" id="kpi-out-stock-sub">0 out of stock</span>
          </div>
        </div>

        <div class="kpi-card" id="kpi-sales">
          <div class="kpi-top">
            <div class="kpi-icon green"><i data-lucide="shopping-cart"></i></div>
            <span class="kpi-trend up" id="kpi-trend-sales">Today</span>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Today's Sales</span>
            <span class="kpi-value" id="kpi-today-sales">₹0.00</span>
            <span class="kpi-sub"><span id="kpi-today-orders">0</span> today • <span id="kpi-total-sales">0</span> total orders</span>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-row">
        <div class="chart-card wide">
          <div class="card-header">
            <div>
              <h3>Sales Trend</h3>
              <div class="card-subtitle">Monthly revenue performance</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="revenueChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="card-header">
            <div>
              <h3>Stock by Category</h3>
              <div class="card-subtitle">Units distributed across categories</div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="categoryChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Bottom Lists -->
      <div class="tables-row">
        <div class="table-card wide">
          <div class="card-header">
            <div>
              <h3>Recent Transactions</h3>
              <div class="card-subtitle">Latest recorded sales</div>
            </div>
            <a href="#" class="view-all" data-page="sales">View All <i data-lucide="arrow-right" style="width:14px;height:14px;"></i></a>
          </div>
          <div class="table-wrap">
            <table class="data-table" id="recentSalesTable">
              <thead>
                <tr><th>Product</th><th>Qty</th><th>Amount</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

        <div class="table-card">
          <div class="card-header">
            <div>
              <h3>Low Stock Alerts</h3>
              <div class="card-subtitle">Items at or below reorder level</div>
            </div>
            <a href="#" class="view-all" data-page="inventory">Restock <i data-lucide="arrow-right" style="width:14px;height:14px;"></i></a>
          </div>
          <div id="lowStockList" class="alert-list"></div>
        </div>
      </div>
    </section>

    <!-- ===== INVENTORY ===== -->
    <section class="page" id="page-inventory">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search name or SKU…" id="invSearch" aria-label="Search inventory" />
          </div>
          <select class="filter-select" id="invCatFilter" aria-label="Filter inventory by category">
            <option value="">All Categories</option>
          </select>
          <select class="filter-select" id="invStatusFilter" aria-label="Filter inventory by status">
            <option value="">All Stock Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
        <div class="action-group">
          <button type="button" class="btn-outline" id="exportInvBtn"><i data-lucide="download"></i> Export CSV</button>
          <button type="button" class="btn-primary" id="invQuickAddBtn"><i data-lucide="plus"></i> Add Item</button>
        </div>
      </div>

      <div class="table-card full has-mobile-cards">
        <div class="table-wrap">
          <table class="data-table" id="inventoryTable">
            <thead>
              <tr>
                <th>SKU</th><th>Product</th><th>Category</th><th>On Hand</th><th>Reorder Lvl</th><th>Status</th><th>Price</th><th>Actions</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="inventoryMobileList"></div>
        <div class="pagination-bar" id="inventoryPagination"></div>
      </div>
    </section>

    <!-- ===== PRODUCTS ===== -->
    <section class="page" id="page-products">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search products or SKU…" id="productSearch" aria-label="Search products" />
          </div>
          <select class="filter-select" id="productCatFilter" aria-label="Filter products by category">
            <option value="">All Categories</option>
          </select>
          <select class="filter-select" id="productStatusFilter" aria-label="Filter products by stock status">
            <option value="">All Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
        <div class="action-group">
          <button type="button" class="btn-primary" id="addProductBtn"><i data-lucide="plus"></i> Add Product</button>
        </div>
      </div>

      <div class="table-card full has-mobile-cards">
        <div class="table-wrap">
          <table class="data-table" id="productsTable">
            <thead>
              <tr>
                <th>SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Supplier</th><th>Actions</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="productsMobileList"></div>
        <div class="pagination-bar" id="productsPagination"></div>
      </div>
    </section>

    <!-- ===== PURCHASES ===== -->
    <section class="page" id="page-purchases">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search purchases or supplier…" id="purchaseSearch" aria-label="Search purchases" />
          </div>
          <select class="filter-select" id="purchaseSupplierFilter" aria-label="Filter purchases by supplier">
            <option value="">All Suppliers</option>
          </select>
        </div>
        <div class="action-group">
          <button type="button" class="btn-primary" id="addPurchaseBtn"><i data-lucide="plus"></i> Record Purchase</button>
        </div>
      </div>

      <div class="kpi-grid mini">
        <div class="kpi-card sm">
          <div class="kpi-body"><span class="kpi-label">Purchase Orders</span><span class="kpi-value" id="p-total-orders">0</span></div>
        </div>
        <div class="kpi-card sm">
          <div class="kpi-body"><span class="kpi-label">Units Restocked</span><span class="kpi-value" id="p-total-units">0</span></div>
        </div>
        <div class="kpi-card sm">
          <div class="kpi-body"><span class="kpi-label">Estimated Cost</span><span class="kpi-value" id="p-total-cost">₹0.00</span></div>
        </div>
      </div>

      <div class="table-card full has-mobile-cards">
        <div class="table-wrap">
          <table class="data-table" id="purchasesTable">
            <thead>
              <tr><th>PO #</th><th>Supplier</th><th>Items</th><th>Total Qty</th><th>Est. Total</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="purchasesMobileList"></div>
        <div class="pagination-bar" id="purchasesPagination"></div>
      </div>
    </section>

    <!-- ===== SALES ===== -->
    <section class="page" id="page-sales">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search customer or product…" id="salesSearch" aria-label="Search sales" />
          </div>
          <input type="date" class="filter-select" id="salesDateFilter" aria-label="Filter sales by date" />
          <button type="button" class="btn-ghost ui-btn-sm" id="clearSalesDateBtn" title="Clear date filter">Clear</button>
        </div>
        <div class="action-group">
          <button type="button" class="btn-primary" id="addSaleBtn"><i data-lucide="plus"></i> Record Sale</button>
        </div>
      </div>

      <div class="kpi-grid mini">
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Total Orders</span><span class="kpi-value" id="s-total-orders">0</span></div></div>
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Total Revenue</span><span class="kpi-value" id="s-total-rev">₹0.00</span></div></div>
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Avg Order Value</span><span class="kpi-value" id="s-avg-order">₹0.00</span></div></div>
      </div>

      <div class="table-card full has-mobile-cards">
        <div class="table-wrap">
          <table class="data-table" id="salesTable">
            <thead>
              <tr><th>Order ID</th><th>Product</th><th>Customer</th><th>Qty</th><th>Amount</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="salesMobileList"></div>
        <div class="pagination-bar" id="salesPagination"></div>
      </div>
    </section>

    <!-- ===== SUPPLIERS ===== -->
    <section class="page" id="page-suppliers">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search suppliers…" id="supSearch" aria-label="Search suppliers" />
          </div>
          <select class="filter-select" id="supCatFilter" aria-label="Filter suppliers by category">
            <option value="">All Categories</option>
          </select>
        </div>
        <div class="action-group">
          <button type="button" class="btn-primary" id="addSupplierBtn"><i data-lucide="plus"></i> Add Supplier</button>
        </div>
      </div>
      <div class="supplier-grid" id="supplierGrid"></div>
    </section>

    <!-- ===== CUSTOMERS ===== -->
    <section class="page" id="page-customers">
      <div class="page-actions">
        <div class="filter-group">
          <div class="search-box sm">
            <i data-lucide="search"></i>
            <input type="search" placeholder="Search customers…" id="custSearch" aria-label="Search customers" />
          </div>
        </div>
        <div class="action-group">
          <button type="button" class="btn-primary" id="custNewSaleBtn"><i data-lucide="plus"></i> New Customer Sale</button>
        </div>
      </div>

      <div class="kpi-grid mini">
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Total Customers</span><span class="kpi-value" id="c-total-customers">0</span></div></div>
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Repeat Customers</span><span class="kpi-value" id="c-repeat-customers">0</span></div></div>
        <div class="kpi-card sm"><div class="kpi-body"><span class="kpi-label">Top Customer Spend</span><span class="kpi-value" id="c-top-spend">₹0.00</span></div></div>
      </div>

      <div class="table-card full has-mobile-cards">
        <div class="table-wrap">
          <table class="data-table" id="customersTable">
            <thead>
              <tr><th>Customer</th><th>Orders</th><th>Units Bought</th><th>Total Spent</th><th>Last Purchase</th><th>Actions</th></tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="customersMobileList"></div>
      </div>
    </section>

    <!-- ===== REPORTS ===== -->
    <section class="page" id="page-reports">
      <div class="page-actions">
        <div class="filter-group">
          <label class="text-muted" style="font-size:0.8rem;">From</label>
          <input type="date" class="filter-select" id="reportDateFrom" aria-label="Report start date" />
          <label class="text-muted" style="font-size:0.8rem;">To</label>
          <input type="date" class="filter-select" id="reportDateTo" aria-label="Report end date" />
          <select class="filter-select" id="reportPreset" aria-label="Report date preset">
            <option value="all">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
        <div class="action-group">
          <button type="button" class="btn-outline" id="exportReportExcelBtn"><i data-lucide="file-spreadsheet"></i> Export Excel</button>
          <button type="button" class="btn-outline" id="exportReportPdfBtn"><i data-lucide="printer"></i> Export PDF</button>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-card wide">
          <div class="card-header">
            <div>
              <h3>Revenue Trend</h3>
              <div class="card-subtitle">Sales revenue for the selected range</div>
            </div>
          </div>
          <div class="chart-container"><canvas id="revTrendChart"></canvas></div>
        </div>
        <div class="chart-card">
          <div class="card-header">
            <div>
              <h3>Category Breakdown</h3>
              <div class="card-subtitle">Stock units by category</div>
            </div>
          </div>
          <div class="chart-container"><canvas id="catBreakChart"></canvas></div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-card wide">
          <div class="card-header">
            <div>
              <h3>Top 5 Selling Products</h3>
              <div class="card-subtitle">Ranked by revenue in selected range</div>
            </div>
          </div>
          <div class="chart-container"><canvas id="topProductsChart"></canvas></div>
        </div>
        <div class="chart-card">
          <div class="card-header">
            <div>
              <h3>Inventory Valuation</h3>
              <div class="card-subtitle">Stock value by category</div>
            </div>
            <span class="kpi-value sm" id="totalInvValue">₹0.00</span>
          </div>
          <div id="invValuationList" class="alert-list"></div>
        </div>
      </div>

      <div class="table-card full">
        <div class="card-header" style="padding:18px 20px; margin-bottom:0; border-bottom:1px solid var(--border-color);">
          <div>
            <h3>Sales Report Summary</h3>
            <div class="card-subtitle">Filtered transactions ready for Excel or PDF export</div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table" id="reportsSummaryTable">
            <thead>
              <tr><th>Order ID</th><th>Date</th><th>Customer</th><th>Product</th><th>Qty</th><th>Amount</th></tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ===== SETTINGS ===== -->
    <section class="page" id="page-settings">
      <div class="page-header-bar">
        <div>
          <h2>Settings</h2>
          <p>Customize appearance, invoice branding, and check system health.</p>
        </div>
      </div>

      <div class="settings-grid">
        <div class="ui-card settings-card">
          <h3>Appearance</h3>
          <div class="setting-row">
            <div>
              <strong>Color Theme</strong>
              <div class="card-subtitle">Choose light or dark mode</div>
            </div>
            <div class="theme-segmented" role="group" aria-label="Color theme">
              <button type="button" class="theme-seg-btn" data-set-theme="light">Light</button>
              <button type="button" class="theme-seg-btn" data-set-theme="dark">Dark</button>
            </div>
          </div>
          <div class="setting-row">
            <div>
              <strong>Table Density</strong>
              <div class="card-subtitle">Adjust row spacing in data tables</div>
            </div>
            <div class="theme-segmented" role="group" aria-label="Table density">
              <button type="button" class="theme-seg-btn" data-set-density="comfortable">Comfortable</button>
              <button type="button" class="theme-seg-btn" data-set-density="compact">Compact</button>
            </div>
          </div>
        </div>

        <div class="ui-card settings-card">
          <h3>Business &amp; Invoice Profile</h3>
          <form id="businessSettingsForm" style="display:flex; flex-direction:column; gap:12px;">
            <div class="form-group">
              <label for="bizName">Business Name (for Invoices)</label>
              <input type="text" id="bizName" placeholder="InvenTrack Store" />
            </div>
            <div class="form-group">
              <label for="bizPhone">Business Phone / Email</label>
              <input type="text" id="bizPhone" placeholder="+91 98765 43210 • store@example.com" />
            </div>
            <div class="form-group">
              <label for="bizAddress">Business Address</label>
              <input type="text" id="bizAddress" placeholder="123 Market Street, City" />
            </div>
            <div>
              <button type="submit" class="btn-primary ui-btn-sm">Save Business Info</button>
            </div>
          </form>
        </div>

        <div class="ui-card settings-card">
          <h3>Account &amp; System Status</h3>
          <div class="setting-row">
            <div>
              <strong>Signed-in User</strong>
              <div class="card-subtitle" id="settingsUserDetail">—</div>
            </div>
            <span class="status-pill success">Active</span>
          </div>
          <div class="setting-row">
            <div>
              <strong>Database &amp; API Health</strong>
              <div class="card-subtitle" id="settingsDbStatus">Checking connection…</div>
            </div>
            <button type="button" class="btn-outline ui-btn-sm" id="recheckSystemBtn">Refresh</button>
          </div>
        </div>
      </div>
    </section>

  </main>
</div>

<!-- Mobile Bottom Navigation -->
<nav class="mobile-bottom-nav" id="mobileBottomNav" aria-label="Mobile quick navigation">
  <button type="button" class="mobile-nav-btn active" data-page="dashboard">
    <i data-lucide="layout-dashboard"></i><span>Home</span>
  </button>
  <button type="button" class="mobile-nav-btn" data-page="inventory">
    <i data-lucide="warehouse"></i><span>Inventory</span>
  </button>
  <button type="button" class="mobile-nav-btn" data-page="sales">
    <i data-lucide="shopping-cart"></i><span>Sales</span>
  </button>
  <button type="button" class="mobile-nav-btn" data-page="purchases">
    <i data-lucide="shopping-bag"></i><span>Purchases</span>
  </button>
  <button type="button" class="mobile-nav-btn" id="mobileMoreBtn">
    <i data-lucide="menu"></i><span>More</span>
  </button>
</nav>

<!-- ===== MODALS ===== -->

<!-- Product Modal (Grouped Fields + Inline Validation + Image Upload Preview) -->
<div class="modal-overlay" id="productModal" role="dialog" aria-modal="true" aria-labelledby="productModalTitle" aria-hidden="true">
  <div class="modal lg-modal">
    <div class="modal-header">
      <h2 id="productModalTitle">Add Product</h2>
      <button type="button" class="close-btn" data-modal="productModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <form id="productForm" class="modal-body grid-2" novalidate>
      <div class="form-section-title">Basic Information</div>

      <div class="form-group">
        <label for="pName">Product Name <span class="req">*</span></label>
        <input type="text" id="pName" required placeholder="e.g. Wireless Barcode Scanner" />
        <span class="field-error" id="pName-error"></span>
      </div>

      <div class="form-group">
        <label for="pSKU">SKU / Barcode <span class="req">*</span></label>
        <div class="input-with-action">
          <input type="text" id="pSKU" required placeholder="e.g. SKU-1042" />
          <button type="button" class="btn-outline ui-btn-sm" id="generateSkuBtn" title="Generate SKU">Auto</button>
        </div>
        <span class="field-error" id="pSKU-error"></span>
      </div>

      <div class="form-group">
        <label for="pCategory">Category <span class="req">*</span></label>
        <select id="pCategory">
          <option>Electronics</option>
          <option>Clothing</option>
          <option>Food &amp; Beverage</option>
          <option>Furniture</option>
          <option>Tools</option>
          <option>Health &amp; Beauty</option>
          <option>Other</option>
        </select>
      </div>

      <div class="form-group">
        <label for="pUnit">Unit</label>
        <select id="pUnit">
          <option value="pcs">Pieces (pcs)</option>
          <option value="box">Box</option>
          <option value="kg">Kilogram (kg)</option>
          <option value="ltr">Liter (ltr)</option>
          <option value="pack">Pack</option>
        </select>
      </div>

      <div class="form-section-title">Pricing &amp; Stock Levels</div>

      <div class="form-group">
        <label for="pPurchasePrice">Purchase Price (₹)</label>
        <input type="number" id="pPurchasePrice" min="0" step="0.01" placeholder="Optional cost reference" />
      </div>

      <div class="form-group">
        <label for="pPrice">Selling Price (₹) <span class="req">*</span></label>
        <input type="number" id="pPrice" min="0" step="0.01" required placeholder="0.00" />
        <span class="field-error" id="pPrice-error"></span>
      </div>

      <div class="form-group">
        <label for="pStock">Quantity on Hand <span class="req">*</span></label>
        <input type="number" id="pStock" min="0" required placeholder="0" />
        <span class="field-error" id="pStock-error"></span>
      </div>

      <div class="form-group">
        <label for="pReorder">Reorder Level</label>
        <input type="number" id="pReorder" min="0" value="10" />
      </div>

      <div class="form-section-title">Supplier, Media &amp; Notes</div>

      <div class="form-group">
        <label for="pSupplier">Supplier</label>
        <select id="pSupplier"><option value="">-- None --</option></select>
      </div>

      <div class="form-group">
        <label for="pImageInput">Product Image</label>
        <div class="image-upload-box">
          <div class="image-preview-thumb" id="pImagePreview"><i data-lucide="image"></i></div>
          <div style="flex:1; min-width:0;">
            <input type="file" id="pImageInput" accept="image/*" style="border:none; padding:0; min-height:auto; font-size:0.8rem;" />
            <span class="field-hint">Optional thumbnail preview (PNG/JPG)</span>
          </div>
        </div>
      </div>

      <div class="form-group full">
        <label for="pDesc">Description</label>
        <textarea id="pDesc" rows="2" placeholder="Optional item notes or specifications…"></textarea>
      </div>
    </form>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="productModal">Cancel</button>
      <button type="button" class="btn-primary" id="saveProductBtn">Save Product</button>
    </div>
  </div>
</div>

<!-- Sale Modal (Fast Line-Item Entry + Auto Totals) -->
<div class="modal-overlay" id="saleModal" role="dialog" aria-modal="true" aria-labelledby="saleModalTitle" aria-hidden="true">
  <div class="modal lg-modal">
    <div class="modal-header">
      <h2 id="saleModalTitle">Record Sale</h2>
      <button type="button" class="close-btn" data-modal="saleModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <form id="saleForm" class="modal-body" novalidate>
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="form-group">
          <label for="sCustomer">Customer Name <span class="req">*</span></label>
          <input type="text" id="sCustomer" list="customerSuggestions" required placeholder="Walk-in Customer or Name" />
          <datalist id="customerSuggestions"></datalist>
          <span class="field-error" id="sCustomer-error"></span>
        </div>
        <div class="form-group">
          <label for="sDate">Sale Date <span class="req">*</span></label>
          <input type="date" id="sDate" required />
          <span class="field-error" id="sDate-error"></span>
        </div>
      </div>

      <!-- Hidden legacy single-product select kept for compatibility -->
      <select id="sProduct" class="sr-only" aria-hidden="true" tabindex="-1"></select>
      <input type="hidden" id="sQty" value="1" />

      <div class="line-items-box">
        <div class="line-items-head">
          <span>Line Items</span>
          <button type="button" class="btn-outline ui-btn-sm" id="addSaleLineBtn"><i data-lucide="plus"></i> Add Item</button>
        </div>
        <div class="line-items-list" id="saleLineItems"></div>
      </div>

      <div class="order-summary-bar" style="margin-bottom:14px;">
        <span>Total Sale Amount</span>
        <span class="order-summary-total" id="saleGrandTotal">₹0.00</span>
      </div>

      <div class="form-group">
        <label for="sNotes">Notes</label>
        <textarea id="sNotes" rows="2" placeholder="Payment method, delivery notes…"></textarea>
      </div>
    </form>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="saleModal">Cancel</button>
      <button type="button" class="btn-outline" id="saveAndPrintSaleBtn"><i data-lucide="printer"></i> Save &amp; Invoice</button>
      <button type="button" class="btn-primary" id="saveSaleBtn">Record Sale</button>
    </div>
  </div>
</div>

<!-- Purchase Modal (Line-Item Restock Entry) -->
<div class="modal-overlay" id="purchaseModal" role="dialog" aria-modal="true" aria-labelledby="purchaseModalTitle" aria-hidden="true">
  <div class="modal lg-modal">
    <div class="modal-header">
      <h2 id="purchaseModalTitle">Record Purchase / Restock</h2>
      <button type="button" class="close-btn" data-modal="purchaseModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <form id="purchaseForm" class="modal-body" novalidate>
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="form-group">
          <label for="poSupplier">Supplier</label>
          <select id="poSupplier"><option value="">-- Direct Restock --</option></select>
        </div>
        <div class="form-group">
          <label for="poDate">Purchase Date <span class="req">*</span></label>
          <input type="date" id="poDate" required />
        </div>
      </div>

      <div class="line-items-box">
        <div class="line-items-head">
          <span>Items Received</span>
          <button type="button" class="btn-outline ui-btn-sm" id="addPurchaseLineBtn"><i data-lucide="plus"></i> Add Item</button>
        </div>
        <div class="line-items-list" id="purchaseLineItems"></div>
      </div>

      <div class="order-summary-bar" style="margin-bottom:14px;">
        <span>Estimated Purchase Total</span>
        <span class="order-summary-total" id="purchaseGrandTotal">₹0.00</span>
      </div>

      <div class="form-group">
        <label for="poNotes">Reference / Notes</label>
        <input type="text" id="poNotes" placeholder="e.g. PO-2026-01, Vendor invoice #" />
      </div>
    </form>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="purchaseModal">Cancel</button>
      <button type="button" class="btn-primary" id="savePurchaseBtn">Receive Stock</button>
    </div>
  </div>
</div>

<!-- Printable Invoice Modal -->
<div class="modal-overlay" id="invoiceModal" role="dialog" aria-modal="true" aria-labelledby="invoiceModalTitle" aria-hidden="true">
  <div class="modal lg-modal">
    <div class="modal-header">
      <h2 id="invoiceModalTitle">Invoice Preview</h2>
      <button type="button" class="close-btn" data-modal="invoiceModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <div class="modal-body">
      <div class="invoice-sheet" id="invoiceSheetContent"></div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="invoiceModal">Close</button>
      <button type="button" class="btn-primary" id="printInvoiceBtn"><i data-lucide="printer"></i> Print Invoice</button>
    </div>
  </div>
</div>

<!-- Supplier Modal (Add & Edit) -->
<div class="modal-overlay" id="supplierModal" role="dialog" aria-modal="true" aria-labelledby="supplierModalTitle" aria-hidden="true">
  <div class="modal">
    <div class="modal-header">
      <h2 id="supplierModalTitle">Add Supplier</h2>
      <button type="button" class="close-btn" data-modal="supplierModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <form id="supplierForm" class="modal-body grid-2" novalidate>
      <div class="form-group">
        <label for="supName">Company Name <span class="req">*</span></label>
        <input type="text" id="supName" required />
        <span class="field-error" id="supName-error"></span>
      </div>
      <div class="form-group">
        <label for="supContact">Contact Person <span class="req">*</span></label>
        <input type="text" id="supContact" required />
        <span class="field-error" id="supContact-error"></span>
      </div>
      <div class="form-group">
        <label for="supEmail">Email <span class="req">*</span></label>
        <input type="email" id="supEmail" required />
        <span class="field-error" id="supEmail-error"></span>
      </div>
      <div class="form-group">
        <label for="supPhone">Phone</label>
        <input type="tel" id="supPhone" />
      </div>
      <div class="form-group">
        <label for="supCountry">Country</label>
        <input type="text" id="supCountry" />
      </div>
      <div class="form-group">
        <label for="supCat">Category Supplied</label>
        <select id="supCat">
          <option value="">-- Select Category --</option>
          <option>Electronics</option>
          <option>Clothing</option>
          <option>Food &amp; Beverage</option>
          <option>Furniture</option>
          <option>Tools</option>
          <option>Health &amp; Beauty</option>
          <option>Other</option>
        </select>
      </div>
      <div class="form-group full">
        <label for="supAddress">Address</label>
        <textarea id="supAddress" rows="2"></textarea>
      </div>
    </form>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="supplierModal">Cancel</button>
      <button type="button" class="btn-primary" id="saveSupplierBtn">Save Supplier</button>
    </div>
  </div>
</div>

<!-- Stock Adjust Modal -->
<div class="modal-overlay" id="stockModal" role="dialog" aria-modal="true" aria-labelledby="stockModalTitle" aria-hidden="true">
  <div class="modal sm-modal">
    <div class="modal-header">
      <h2 id="stockModalTitle">Adjust Stock</h2>
      <button type="button" class="close-btn" data-modal="stockModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <div class="modal-body">
      <p id="stockAdjProduct" class="adj-product-name"></p>
      <div class="stock-adj-row">
        <button type="button" class="adj-btn minus" id="adjMinus" aria-label="Decrease quantity">-</button>
        <input type="number" id="adjQty" value="1" min="1" class="adj-input" aria-label="Adjustment quantity" />
        <button type="button" class="adj-btn plus" id="adjPlus" aria-label="Increase quantity">+</button>
      </div>
      <div class="stock-preview-pill" id="stockPreviewPill"></div>
      <div class="form-group" style="margin-bottom:12px;">
        <label for="adjType">Adjustment Type</label>
        <select id="adjType">
          <option value="add">Add Stock (Restock)</option>
          <option value="remove">Remove Stock (Deduct)</option>
        </select>
      </div>
      <div class="form-group">
        <label for="adjReason">Reason</label>
        <input type="text" id="adjReason" placeholder="e.g. Purchase order, Damaged goods…" />
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn-outline" data-modal="stockModal">Cancel</button>
      <button type="button" class="btn-primary" id="saveStockBtn">Apply Adjustment</button>
    </div>
  </div>
</div>

<!-- Confirmation Dialog Modal -->
<div class="modal-overlay" id="confirmModal" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle" aria-hidden="true">
  <div class="modal sm-modal">
    <div class="modal-header">
      <h2 id="confirmModalTitle">Confirm Action</h2>
      <button type="button" class="close-btn" data-modal="confirmModal" aria-label="Close modal"><i data-lucide="x"></i></button>
    </div>
    <div class="modal-body">
      <p id="confirmModalMessage" style="color:var(--text-secondary);"></p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn-outline" id="confirmCancelBtn">Cancel</button>
      <button type="button" class="btn-danger" id="confirmOkBtn">Delete</button>
    </div>
  </div>
</div>

<!-- Toast Container & Legacy Fallback -->
<div class="toast-container" id="toastContainer"></div>
<div class="toast" id="toast" style="display:none;"></div>

<!-- Debug Console (preserved for troubleshooting) -->
<div id="debugConsole" style="display:none; position:fixed; bottom:10px; right:10px; background:#1a1a1a; color:#0f0; padding:10px; border-radius:8px; max-width:400px; max-height:200px; overflow-y:auto; font-family:monospace; font-size:11px; z-index:9999; border:1px solid #0f0;">
  <div style="margin-bottom:5px; font-weight:bold;">Debug Console <button onclick="document.getElementById('debugConsole').style.display='none'; return false;" style="float:right; background:none; border:none; color:#0f0; cursor:pointer;">✕</button></div>
  <div id="debugOutput"></div>
</div>

<script>
// Debug logging
window.debugLogs = [];
const debugOutput = document.getElementById('debugOutput');

const originalLog = console.log;
const originalError = console.error;

console.log = function(...args) {
    originalLog(...args);
    const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    window.debugLogs.push(msg);
    if (debugOutput) debugOutput.innerHTML += '<div>' + msg.substring(0, 300) + '</div>';
};

console.error = function(...args) {
    originalError(...args);
    const msg = '[ERROR] ' + args.map(a => {
        if (a instanceof Error) return a.message;
        return typeof a === 'object' ? JSON.stringify(a) : String(a);
    }).join(' ');
    window.debugLogs.push(msg);
    if (debugOutput) debugOutput.innerHTML += '<div style="color:#f00;">' + msg.substring(0, 300) + '</div>';
    document.getElementById('debugConsole').style.display = 'block';
};

window.addEventListener('error', (e) => {
    console.error('Global Error:', e.message, e.filename, e.lineno);
    document.getElementById('debugConsole').style.display = 'block';
});
</script>

<script src="components.js"></script>
<script src="app.js"></script>
</body>
</html>
