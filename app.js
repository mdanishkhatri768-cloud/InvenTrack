// app.js - InvenTrack Frontend Controller (Preserves all existing API contracts & DB fields)

const API_BASE = 'api/';

const state = {
  currentPage: 'dashboard',
  products: [],
  sales: [],
  suppliers: [],
  purchases: [],
  charts: {
    revenue: null,
    category: null,
    revTrend: null,
    catBreak: null,
    topProducts: null
  },
  productsView: { sortKey: 'id', sortDir: 'desc', page: 1, pageSize: 10 },
  inventoryView: { sortKey: 'stock', sortDir: 'asc', page: 1, pageSize: 10 },
  salesView: { sortKey: 'id', sortDir: 'desc', page: 1, pageSize: 10 },
  purchasesView: { page: 1, pageSize: 10 },
  currentAdjProduct: null,
  lastLowStockItems: []
};

async function apiFetch(url, options = {}) {
  const userStr = localStorage.getItem('inv_user');
  if (userStr) {
    const user = JSON.parse(userStr);
    if (!options.headers) options.headers = {};
    options.headers['X-User-Id'] = user.id;
    options.headers['X-User-Role'] = user.role;
  }
  console.log('API Call:', url, options);
  const response = await fetch(url, options);
  console.log('API Response:', url, response.status, response.statusText);
  return response;
}

// ================== INIT & THEME ==================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initDensity();
  if (window.lucide) lucide.createIcons();
  console.log('App initialized');
  checkSystemStatus();
  initAuth();
});

function initTheme() {
  const saved = localStorage.getItem('inv_theme') || 'light';
  applyTheme(saved, false);

  const toggleBtns = [
    document.getElementById('themeToggleBtn'),
    document.getElementById('authThemeToggle'),
    document.getElementById('profileThemeBtn')
  ];
  toggleBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark', true);
      });
    }
  });

  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-set-theme'), true));
  });
}

function applyTheme(theme, reRenderCharts = true) {
  const isDark = theme === 'dark';
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  localStorage.setItem('inv_theme', isDark ? 'dark' : 'light');

  const iconName = isDark ? 'sun' : 'moon';
  ['themeToggleBtn', 'authThemeToggle'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.innerHTML = `<i data-lucide="${iconName}"></i>`;
  });

  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-set-theme') === (isDark ? 'dark' : 'light'));
  });

  if (window.lucide) lucide.createIcons();

  if (reRenderCharts) {
    if (state.currentPage === 'dashboard') loadDashboard();
    if (state.currentPage === 'reports') loadReports();
  }
}

function initDensity() {
  const density = localStorage.getItem('inv_density') || 'comfortable';
  applyDensity(density);
  document.querySelectorAll('[data-set-density]').forEach(btn => {
    btn.addEventListener('click', () => applyDensity(btn.getAttribute('data-set-density')));
  });
}

function applyDensity(density) {
  document.body.classList.toggle('density-compact', density === 'compact');
  localStorage.setItem('inv_density', density);
  document.querySelectorAll('[data-set-density]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-set-density') === density);
  });
}

// System Status Check
async function checkSystemStatus() {
  try {
    const res = await fetch('api/status.php');
    const data = await res.json();
    console.log('System Status:', data);
    const dbStatusEl = document.getElementById('settingsDbStatus');
    if (dbStatusEl) {
      if (data.status === 'ok') {
        const counts = data.table_counts || {};
        dbStatusEl.textContent = `Connected • ${counts.products ?? 0} products, ${counts.sales ?? 0} sales, ${counts.suppliers ?? 0} suppliers`;
      } else {
        dbStatusEl.textContent = 'Database connection issue';
      }
    }
    if (data.status !== 'ok') {
      console.error('Database connection failed!', data);
      showToast('Database connection failed. Please check your server.', true);
    }
  } catch (e) {
    console.error('Status check failed:', e);
    const dbStatusEl = document.getElementById('settingsDbStatus');
    if (dbStatusEl) dbStatusEl.textContent = 'Unable to reach status endpoint';
  }
}

// ================== AUTHENTICATION ==================
function initAuth() {
  const user = localStorage.getItem('inv_user');
  if (!user) {
    document.getElementById('authWrapper').style.display = 'flex';
    document.querySelector('.main-wrapper').style.display = 'none';
    document.getElementById('sidebar').style.display = 'none';
    const mobNav = document.getElementById('mobileBottomNav');
    if (mobNav) mobNav.style.display = 'none';
    setupAuthListeners();
  } else {
    document.getElementById('authWrapper').style.display = 'none';
    document.querySelector('.main-wrapper').style.display = 'flex';
    document.getElementById('sidebar').style.display = 'flex';
    const mobNav = document.getElementById('mobileBottomNav');
    if (mobNav) mobNav.style.display = '';

    const uObj = JSON.parse(user);
    document.querySelectorAll('.user-name').forEach(el => { el.innerText = uObj.name || 'Admin'; });
    document.querySelectorAll('.user-role').forEach(el => { el.innerText = uObj.role || 'Admin'; });
    const initials = (uObj.name || 'AD').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    document.querySelectorAll('.user-avatar, .avatar-sm').forEach(el => { el.innerText = initials; });

    const detailEl = document.getElementById('settingsUserDetail');
    if (detailEl) detailEl.textContent = `${uObj.name} (@${uObj.username || 'user'}) • ${uObj.email || ''}`;

    initApp();
  }
}

function initApp() {
  initRouting();
  initTopbarControls();
  initModals();
  initPageListeners();
  loadSettingsForm();
  loadDashboard();

  const handleLogout = async () => {
    const ok = await UI.ConfirmDialog({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out of InvenTrack?',
      confirmLabel: 'Sign Out',
      variant: 'primary'
    });
    if (ok) {
      localStorage.removeItem('inv_user');
      window.location.reload();
    }
  };

  const logoutBtn = document.getElementById('logoutBtn');
  const profileLogoutBtn = document.getElementById('profileLogoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
  if (profileLogoutBtn) profileLogoutBtn.addEventListener('click', handleLogout);
}

function setupAuthListeners() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const showRegBtn = document.getElementById('showRegisterBtn');
  const showLoginBtn = document.getElementById('showLoginBtn');
  const subtitle = document.getElementById('authSubtitle');

  showRegBtn.addEventListener('click', (e) => {
    e.preventDefault();
    UI.clearFormErrors(loginForm);
    loginForm.classList.remove('active');
    registerForm.classList.add('active');
    subtitle.innerText = 'Create a new account';
  });

  showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    UI.clearFormErrors(registerForm);
    registerForm.classList.remove('active');
    loginForm.classList.add('active');
    subtitle.innerText = 'Sign in to your account';
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.clearFormErrors(loginForm);
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    let valid = true;
    if (!username) { UI.setFieldError('loginUsername', 'Username or email is required'); valid = false; }
    if (!password) { UI.setFieldError('loginPassword', 'Password is required'); valid = false; }
    if (!valid) return;

    try {
      const res = await apiFetch(API_BASE + 'auth.php?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('inv_user', JSON.stringify(data.user));
        window.location.reload();
      } else {
        showToast(data.error || 'Invalid credentials', true);
      }
    } catch (err) {
      showToast('Network error while signing in', true);
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.clearFormErrors(registerForm);
    const payload = {
      name: document.getElementById('regName').value.trim(),
      username: document.getElementById('regUsername').value.trim(),
      email: document.getElementById('regEmail').value.trim(),
      password: document.getElementById('regPassword').value
    };

    let valid = true;
    if (!payload.name) { UI.setFieldError('regName', 'Full name is required'); valid = false; }
    if (!payload.username) { UI.setFieldError('regUsername', 'Username is required'); valid = false; }
    if (!payload.email) { UI.setFieldError('regEmail', 'Valid email is required'); valid = false; }
    if (!payload.password || payload.password.length < 4) { UI.setFieldError('regPassword', 'Password is required'); valid = false; }
    if (!valid) return;

    try {
      const res = await apiFetch(API_BASE + 'auth.php?action=register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Registration successful! Please sign in.');
        showLoginBtn.click();
        registerForm.reset();
      } else {
        showToast(data.error || 'Registration failed', true);
      }
    } catch (err) {
      showToast('Network error while registering', true);
    }
  });
}

// ================== ROUTING & SIDEBAR ==================
const PAGE_TITLES = {
  dashboard: 'Dashboard',
  inventory: 'Inventory',
  products: 'Products',
  purchases: 'Purchases',
  sales: 'Sales',
  suppliers: 'Suppliers',
  customers: 'Customers',
  reports: 'Reports',
  settings: 'Settings'
};

function initRouting() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.getAttribute('data-page');
      if (page) navigateTo(page);
    });
  });

  document.querySelectorAll('.mobile-nav-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.getAttribute('data-page');
      if (page) navigateTo(page);
    });
  });

  document.querySelectorAll('.view-all').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const page = btn.getAttribute('data-page');
      if (page) navigateTo(page);
    });
  });

  // Mobile sidebar drawer toggles
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const openDrawer = () => {
    sidebar.classList.add('show');
    backdrop.classList.add('show');
  };
  const closeDrawer = () => {
    sidebar.classList.remove('show');
    backdrop.classList.remove('show');
  };

  const menuBtn = document.getElementById('menuBtn');
  const mobileMoreBtn = document.getElementById('mobileMoreBtn');
  const closeBtn = document.getElementById('sidebarCloseBtn');
  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (mobileMoreBtn) mobileMoreBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
}

function navigateTo(pageId) {
  state.currentPage = pageId;
  closeAllDropdowns();

  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar) sidebar.classList.remove('show');
  if (backdrop) backdrop.classList.remove('show');

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.mobile-nav-btn').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));

  const navBtn = document.getElementById(`nav-${pageId}`);
  const mobBtn = document.querySelector(`.mobile-nav-btn[data-page="${pageId}"]`);
  const pageEl = document.getElementById(`page-${pageId}`);

  if (navBtn) navBtn.classList.add('active');
  if (mobBtn) mobBtn.classList.add('active');
  if (pageEl) pageEl.classList.add('active');

  document.getElementById('pageTitle').innerText = PAGE_TITLES[pageId] || (pageId.charAt(0).toUpperCase() + pageId.slice(1));

  switch (pageId) {
    case 'dashboard': loadDashboard(); break;
    case 'products': loadProducts(); break;
    case 'inventory': loadInventory(); break;
    case 'purchases': loadPurchases(); break;
    case 'sales': loadSales(); break;
    case 'suppliers': loadSuppliers(); break;
    case 'customers': loadCustomers(); break;
    case 'reports': loadReports(); break;
    case 'settings': checkSystemStatus(); loadSettingsForm(); break;
  }
}

// ================== TOPBAR DROPDOWNS & GLOBAL SEARCH ==================
function closeAllDropdowns() {
  document.querySelectorAll('.dropdown-menu.open').forEach(el => el.classList.remove('open'));
  const gs = document.getElementById('globalSearchResults');
  if (gs) gs.classList.remove('open');
}

function initTopbarControls() {
  const quickAddBtn = document.getElementById('quickAddBtn');
  const quickAddMenu = document.getElementById('quickAddMenu');
  const notifBtn = document.getElementById('notifBtn');
  const notifPopover = document.getElementById('notifPopover');
  const profileBtn = document.getElementById('profileMenuBtn');
  const profileDropdown = document.getElementById('profileDropdown');

  const toggleMenu = (menu) => {
    const wasOpen = menu.classList.contains('open');
    closeAllDropdowns();
    if (!wasOpen) menu.classList.add('open');
  };

  if (quickAddBtn && quickAddMenu) {
    quickAddBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu(quickAddMenu);
    });
    quickAddMenu.querySelectorAll('[data-quick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-quick');
        closeAllDropdowns();
        if (action === 'product') openAddProductModal();
        else if (action === 'sale') openSaleModal();
        else if (action === 'purchase') openPurchaseModal();
        else if (action === 'supplier') openAddSupplierModal();
      });
    });
  }

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu(notifPopover);
    });
  }

  if (profileBtn && profileDropdown) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu(profileDropdown);
    });
    profileDropdown.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-nav')));
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-wrap') && !e.target.closest('.search-wrapper')) {
      closeAllDropdowns();
    }
  });

  // Global search
  const globalSearch = document.getElementById('globalSearch');
  const gsPopover = document.getElementById('globalSearchResults');
  if (globalSearch && gsPopover) {
    globalSearch.addEventListener('input', async () => {
      const q = globalSearch.value.trim().toLowerCase();
      if (!q) {
        gsPopover.classList.remove('open');
        return;
      }
      if (state.products.length === 0) await fetchProductsData();
      if (state.sales.length === 0) await fetchSalesData();
      if (state.suppliers.length === 0) await fetchSuppliersData();

      const matchedProducts = state.products.filter(p =>
        (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q)
      ).slice(0, 4);
      const matchedSales = state.sales.filter(s =>
        (s.customer || '').toLowerCase().includes(q) || (s.product_name || '').toLowerCase().includes(q)
      ).slice(0, 3);
      const matchedSuppliers = state.suppliers.filter(sup =>
        (sup.name || '').toLowerCase().includes(q)
      ).slice(0, 3);

      let html = '';
      if (matchedProducts.length) {
        html += `<div class="gs-group-title">Products</div>`;
        html += matchedProducts.map(p => `
          <button type="button" class="gs-item" data-gs-type="product" data-id="${p.id}">
            <span><strong>${UI.escapeHtml(p.name)}</strong> <span class="gs-item-meta">(${UI.escapeHtml(p.sku)})</span></span>
            <span class="gs-item-meta">${p.stock} in stock</span>
          </button>
        `).join('');
      }
      if (matchedSales.length) {
        html += `<div class="gs-group-title">Sales</div>`;
        html += matchedSales.map(s => `
          <button type="button" class="gs-item" data-gs-type="sale" data-id="${s.id}">
            <span><strong>${UI.escapeHtml(s.customer)}</strong> <span class="gs-item-meta">${UI.escapeHtml(s.product_name)}</span></span>
            <span class="gs-item-meta">${formatCurrency(s.amount)}</span>
          </button>
        `).join('');
      }
      if (matchedSuppliers.length) {
        html += `<div class="gs-group-title">Suppliers</div>`;
        html += matchedSuppliers.map(sup => `
          <button type="button" class="gs-item" data-gs-type="supplier" data-id="${sup.id}">
            <span><strong>${UI.escapeHtml(sup.name)}</strong></span>
            <span class="gs-item-meta">${UI.escapeHtml(sup.contact || '')}</span>
          </button>
        `).join('');
      }

      if (!html) {
        html = `<div style="padding:14px; text-align:center; color:var(--text-muted); font-size:0.875rem;">No matches for "${UI.escapeHtml(q)}"</div>`;
      }

      gsPopover.innerHTML = html;
      gsPopover.classList.add('open');

      gsPopover.querySelectorAll('.gs-item').forEach(item => {
        item.addEventListener('click', () => {
          const type = item.getAttribute('data-gs-type');
          const id = parseInt(item.getAttribute('data-id'), 10);
          gsPopover.classList.remove('open');
          if (type === 'product') {
            navigateTo('products');
            editProduct(id);
          } else if (type === 'sale') {
            navigateTo('sales');
            openInvoiceModal(id);
          } else if (type === 'supplier') {
            navigateTo('suppliers');
          }
        });
      });
    });
  }
}

// ================== UTILS & LOCAL METADATA ==================
function showToast(msg, isError = false) {
  UI.Toast(msg, isError);
}

function formatCurrency(amount) {
  const num = parseFloat(amount);
  return '₹' + (Number.isNaN(num) ? '0.00' : num.toFixed(2));
}

function getStockBadge(stock, reorderLevel) {
  const s = Number(stock) || 0;
  const r = Number(reorderLevel) || 0;
  if (s <= 0) return UI.Badge({ text: 'Out of Stock', variant: 'danger' });
  if (s <= r) return UI.Badge({ text: 'Low Stock', variant: 'warning' });
  return UI.Badge({ text: 'In Stock', variant: 'success' });
}

function getStockStatusKey(stock, reorderLevel) {
  const s = Number(stock) || 0;
  const r = Number(reorderLevel) || 0;
  if (s <= 0) return 'out';
  if (s <= r) return 'low';
  return 'in-stock';
}

function getUserStorageKey(prefix) {
  try {
    const u = JSON.parse(localStorage.getItem('inv_user') || '{}');
    return `${prefix}_${u.id || 'default'}`;
  } catch (e) {
    return `${prefix}_default`;
  }
}

function getProductMetaMap() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('inv_product_meta')) || '{}');
  } catch (e) {
    return {};
  }
}

function saveProductMeta(sku, meta) {
  if (!sku) return;
  const map = getProductMetaMap();
  map[sku] = { ...(map[sku] || {}), ...meta };
  try {
    localStorage.setItem(getUserStorageKey('inv_product_meta'), JSON.stringify(map));
  } catch (e) {
    console.warn('Could not save product meta in localStorage', e);
  }
}

function getBusinessProfile() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('inv_biz_profile')) || '{}');
  } catch (e) {
    return {};
  }
}

// ================== MODALS ==================
function initModals() {
  // Close via [data-modal] buttons
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = btn.getAttribute('data-modal');
      const modal = document.getElementById(modalId);
      if (modal && modal.classList.contains('active')) {
        UI.closeModal(modalId);
      } else if (modal) {
        UI.openModal(modalId);
      }
    });
  });

  // Close when clicking backdrop
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && overlay.id !== 'confirmModal') {
        UI.closeModal(overlay.id);
      }
    });
  });

  // Escape key closes active modal or dropdown
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      document.querySelectorAll('.modal-overlay.active').forEach(m => {
        if (m.id !== 'confirmModal') UI.closeModal(m.id);
      });
    }
  });

  // Open Modal buttons
  const addProductBtn = document.getElementById('addProductBtn');
  const invQuickAddBtn = document.getElementById('invQuickAddBtn');
  const addSupplierBtn = document.getElementById('addSupplierBtn');
  const addSaleBtn = document.getElementById('addSaleBtn');
  const dashRecordSaleBtn = document.getElementById('dashRecordSaleBtn');
  const dashAddStockBtn = document.getElementById('dashAddStockBtn');
  const addPurchaseBtn = document.getElementById('addPurchaseBtn');
  const custNewSaleBtn = document.getElementById('custNewSaleBtn');

  if (addProductBtn) addProductBtn.addEventListener('click', openAddProductModal);
  if (invQuickAddBtn) invQuickAddBtn.addEventListener('click', openAddProductModal);
  if (addSupplierBtn) addSupplierBtn.addEventListener('click', openAddSupplierModal);
  if (addSaleBtn) addSaleBtn.addEventListener('click', () => openSaleModal());
  if (dashRecordSaleBtn) dashRecordSaleBtn.addEventListener('click', () => openSaleModal());
  if (dashAddStockBtn) dashAddStockBtn.addEventListener('click', openPurchaseModal);
  if (addPurchaseBtn) addPurchaseBtn.addEventListener('click', openPurchaseModal);
  if (custNewSaleBtn) custNewSaleBtn.addEventListener('click', () => openSaleModal());

  // Save triggers
  document.getElementById('saveProductBtn')?.addEventListener('click', saveProduct);
  document.getElementById('saveSupplierBtn')?.addEventListener('click', saveSupplier);
  document.getElementById('saveSaleBtn')?.addEventListener('click', () => saveSale(false));
  document.getElementById('saveAndPrintSaleBtn')?.addEventListener('click', () => saveSale(true));
  document.getElementById('savePurchaseBtn')?.addEventListener('click', savePurchase);
  document.getElementById('saveStockBtn')?.addEventListener('click', saveStockAdj);
  document.getElementById('printInvoiceBtn')?.addEventListener('click', () => {
    document.body.classList.add('printing-invoice');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-invoice'), 300);
  });

  // Product modal helpers (SKU auto-gen + image upload preview)
  document.getElementById('generateSkuBtn')?.addEventListener('click', () => {
    const name = (document.getElementById('pName').value || 'ITM').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 3) || 'ITM';
    const rand = Math.floor(1000 + Math.random() * 9000);
    document.getElementById('pSKU').value = `${name}-${rand}`;
    UI.setFieldError('pSKU', '');
  });

  const pImageInput = document.getElementById('pImageInput');
  if (pImageInput) {
    pImageInput.addEventListener('change', () => {
      const file = pImageInput.files && pImageInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const preview = document.getElementById('pImagePreview');
        if (preview) {
          preview.innerHTML = `<img src="${ev.target.result}" alt="Product preview" />`;
          preview.setAttribute('data-image', ev.target.result);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  // Sale & Purchase line item adders
  document.getElementById('addSaleLineBtn')?.addEventListener('click', () => addSaleLineRow());
  document.getElementById('addPurchaseLineBtn')?.addEventListener('click', () => addPurchaseLineRow());

  // Stock adjustment stepper & preview
  const adjMinusBtn = document.getElementById('adjMinus');
  const adjPlusBtn = document.getElementById('adjPlus');
  const adjQtyInput = document.getElementById('adjQty');
  const adjTypeSelect = document.getElementById('adjType');

  const updateStockPreview = () => {
    if (!state.currentAdjProduct) return;
    const qty = Math.max(1, parseInt(adjQtyInput.value, 10) || 1);
    const type = adjTypeSelect.value;
    const current = Number(state.currentAdjProduct.stock) || 0;
    const next = type === 'add' ? current + qty : current - qty;
    const pill = document.getElementById('stockPreviewPill');
    if (pill) {
      pill.innerHTML = `Current: <strong>${current}</strong> → Projected: <strong style="color:${next < 0 ? 'var(--danger)' : 'var(--primary)'};">${next}</strong>`;
    }
  };

  adjMinusBtn?.addEventListener('click', () => {
    if (adjQtyInput && parseInt(adjQtyInput.value, 10) > 1) {
      adjQtyInput.value = parseInt(adjQtyInput.value, 10) - 1;
      updateStockPreview();
    }
  });
  adjPlusBtn?.addEventListener('click', () => {
    if (adjQtyInput) {
      adjQtyInput.value = (parseInt(adjQtyInput.value, 10) || 1) + 1;
      updateStockPreview();
    }
  });
  adjQtyInput?.addEventListener('input', updateStockPreview);
  adjTypeSelect?.addEventListener('change', updateStockPreview);
}

function initPageListeners() {
  // Products filters
  document.getElementById('productSearch')?.addEventListener('input', () => { state.productsView.page = 1; renderProductsTable(); });
  document.getElementById('productCatFilter')?.addEventListener('change', () => { state.productsView.page = 1; renderProductsTable(); });
  document.getElementById('productStatusFilter')?.addEventListener('change', () => { state.productsView.page = 1; renderProductsTable(); });

  // Inventory filters + CSV export
  document.getElementById('invSearch')?.addEventListener('input', () => { state.inventoryView.page = 1; renderInventoryTable(); });
  document.getElementById('invCatFilter')?.addEventListener('change', () => { state.inventoryView.page = 1; renderInventoryTable(); });
  document.getElementById('invStatusFilter')?.addEventListener('change', () => { state.inventoryView.page = 1; renderInventoryTable(); });
  document.getElementById('exportInvBtn')?.addEventListener('click', exportInventoryCsv);

  // Sales filters
  document.getElementById('salesSearch')?.addEventListener('input', () => { state.salesView.page = 1; renderSalesTable(); });
  document.getElementById('salesDateFilter')?.addEventListener('change', () => { state.salesView.page = 1; renderSalesTable(); });
  document.getElementById('clearSalesDateBtn')?.addEventListener('click', () => {
    const df = document.getElementById('salesDateFilter');
    if (df) df.value = '';
    state.salesView.page = 1;
    renderSalesTable();
  });

  // Purchases filters
  document.getElementById('purchaseSearch')?.addEventListener('input', () => { state.purchasesView.page = 1; renderPurchasesTable(); });
  document.getElementById('purchaseSupplierFilter')?.addEventListener('change', () => { state.purchasesView.page = 1; renderPurchasesTable(); });

  // Suppliers filters
  document.getElementById('supSearch')?.addEventListener('input', renderSuppliersGrid);
  document.getElementById('supCatFilter')?.addEventListener('change', renderSuppliersGrid);

  // Customers search
  document.getElementById('custSearch')?.addEventListener('input', renderCustomersTable);

  // Reports filters & exports
  document.getElementById('reportPreset')?.addEventListener('change', applyReportPreset);
  document.getElementById('reportDateFrom')?.addEventListener('change', renderReportsView);
  document.getElementById('reportDateTo')?.addEventListener('change', renderReportsView);
  document.getElementById('exportReportExcelBtn')?.addEventListener('click', exportReportExcel);
  document.getElementById('exportReportPdfBtn')?.addEventListener('click', () => window.print());

  // Settings
  document.getElementById('recheckSystemBtn')?.addEventListener('click', checkSystemStatus);
  document.getElementById('businessSettingsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const profile = {
      name: document.getElementById('bizName').value.trim(),
      phone: document.getElementById('bizPhone').value.trim(),
      address: document.getElementById('bizAddress').value.trim()
    };
    localStorage.setItem(getUserStorageKey('inv_biz_profile'), JSON.stringify(profile));
    showToast('Business profile saved!');
  });
}

function loadSettingsForm() {
  const profile = getBusinessProfile();
  const bizName = document.getElementById('bizName');
  const bizPhone = document.getElementById('bizPhone');
  const bizAddress = document.getElementById('bizAddress');
  if (bizName) bizName.value = profile.name || 'InvenTrack Store';
  if (bizPhone) bizPhone.value = profile.phone || '';
  if (bizAddress) bizAddress.value = profile.address || '';
}

// ================== SHARED DATA FETCHERS ==================
async function fetchProductsData() {
  const res = await apiFetch(API_BASE + 'products.php');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  const data = await res.json();
  state.products = data.data || [];
  populateCategoryFilters();
  return state.products;
}

async function fetchSalesData() {
  const res = await apiFetch(API_BASE + 'sales.php');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  const data = await res.json();
  state.sales = data.data || [];
  return state.sales;
}

async function fetchSuppliersData() {
  const res = await apiFetch(API_BASE + 'suppliers.php');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  const data = await res.json();
  state.suppliers = data.data || [];
  return state.suppliers;
}

function populateCategoryFilters() {
  const defaults = ['Electronics', 'Clothing', 'Food & Beverage', 'Furniture', 'Tools', 'Health & Beauty', 'Other'];
  const fromData = state.products.map(p => p.category).filter(Boolean);
  const categories = Array.from(new Set([...defaults, ...fromData]));

  ['productCatFilter', 'invCatFilter', 'supCatFilter'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const currentVal = sel.value;
    sel.innerHTML = `<option value="">All Categories</option>` + categories.map(c => `<option value="${UI.escapeHtml(c)}">${UI.escapeHtml(c)}</option>`).join('');
    sel.value = currentVal;
  });
}

// ================== DASHBOARD ==================
async function loadDashboard() {
  const recentBody = document.querySelector('#recentSalesTable tbody');
  const lowStockList = document.getElementById('lowStockList');
  if (recentBody) recentBody.innerHTML = UI.SkeletonRows(5, 4);
  if (lowStockList) lowStockList.innerHTML = UI.SkeletonCards(2);

  try {
    const [dashRes, products, sales] = await Promise.all([
      apiFetch(API_BASE + 'dashboard.php'),
      fetchProductsData().catch(() => []),
      fetchSalesData().catch(() => [])
    ]);

    if (!dashRes.ok) {
      const errorData = await dashRes.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${dashRes.status}`);
    }

    const data = await dashRes.json();
    if (data.error) throw new Error(data.error);

    // Compute enhanced summary metrics without modifying backend logic
    const totalUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const stockValue = products.reduce((sum, p) => sum + ((Number(p.price) || 0) * (Number(p.stock) || 0)), 0);
    const outOfStockCount = products.filter(p => Number(p.stock) <= 0).length;

    const todayStr = new Date().toISOString().slice(0, 10);
    const todaysSalesRows = sales.filter(s => (s.sale_date || '').slice(0, 10) === todayStr);
    const todayRevenue = todaysSalesRows.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

    // Populate KPIs
    document.getElementById('kpi-total-products').innerText = data.kpi.total_products;
    document.getElementById('kpi-total-units').innerText = `${totalUnits} units on hand`;
    document.getElementById('kpi-stock-value').innerText = formatCurrency(stockValue);
    document.getElementById('kpi-total-revenue').innerText = formatCurrency(data.kpi.total_revenue);
    document.getElementById('kpi-low-stock').innerText = data.kpi.low_stock;
    document.getElementById('kpi-out-stock-sub').innerText = `${outOfStockCount} out of stock`;
    document.getElementById('kpi-today-sales').innerText = formatCurrency(todayRevenue);
    document.getElementById('kpi-today-orders').innerText = todaysSalesRows.length;
    document.getElementById('kpi-total-sales').innerText = data.kpi.total_sales;

    // Update notification badge & popover
    const lowStockItems = (data.lists && data.lists.low_stock) || [];
    state.lastLowStockItems = lowStockItems;
    updateNotifBadge(data.kpi.low_stock, lowStockItems);

    // Render Recent Sales
    if (recentBody) {
      recentBody.innerHTML = '';
      if (data.lists && data.lists.recent_sales && data.lists.recent_sales.length > 0) {
        data.lists.recent_sales.forEach(sale => {
          recentBody.innerHTML += `
            <tr>
              <td><strong>${UI.escapeHtml(sale.product_name)}</strong></td>
              <td>${sale.qty}</td>
              <td><strong>${formatCurrency(sale.amount)}</strong></td>
              <td>${UI.escapeHtml(sale.sale_date || '')}</td>
              <td>${UI.Badge({ text: 'Paid', variant: 'success' })}</td>
            </tr>
          `;
        });
      } else {
        recentBody.innerHTML = `<tr><td colspan="5">${UI.EmptyState({ icon: 'shopping-cart', title: 'No transactions yet', message: 'Record your first sale to see recent activity here.' })}</td></tr>`;
      }
    }

    // Render Low Stock Alert List with 1-click Restock
    if (lowStockList) {
      lowStockList.innerHTML = '';
      if (lowStockItems.length === 0) {
        lowStockList.innerHTML = `
          <div class="alert-item normal">
            <div class="alert-item-info">
              <strong>All stock levels healthy</strong>
              <span>No products are below reorder threshold.</span>
            </div>
          </div>
        `;
      } else {
        lowStockItems.forEach(item => {
          const isOut = Number(item.stock) <= 0;
          lowStockList.innerHTML += `
            <div class="alert-item ${isOut ? 'danger' : ''}">
              <div class="alert-item-info">
                <strong>${UI.escapeHtml(item.name)}</strong>
                <span>SKU: ${UI.escapeHtml(item.sku)} • Stock: ${item.stock} (Min: ${item.reorder_level})</span>
              </div>
              <button type="button" class="btn-outline ui-btn-sm" onclick="openAdjustModal(${item.id}, '${UI.escapeHtml(item.name).replace(/'/g, "\\'")}', ${item.stock})">
                Restock
              </button>
            </div>
          `;
        });
      }
    }

    renderDashboardCharts(data.charts || {});
    if (window.lucide) lucide.createIcons();
  } catch (e) {
    console.error('Dashboard load error:', e);
    showToast('Failed to load dashboard data: ' + e.message, true);
  }
}

function updateNotifBadge(count, items) {
  const badge = document.getElementById('notifBadge');
  const listEl = document.getElementById('notifPopoverList');
  if (badge) {
    badge.innerText = count || 0;
    badge.classList.toggle('is-zero', !count || Number(count) <= 0);
  }
  if (listEl) {
    if (!items || items.length === 0) {
      listEl.innerHTML = `<div class="text-muted" style="font-size:0.825rem; padding:8px 0;">All stock levels look good.</div>`;
    } else {
      listEl.innerHTML = items.map(item => `
        <div class="alert-item ${Number(item.stock) <= 0 ? 'danger' : ''}" style="padding:8px 10px;">
          <div class="alert-item-info">
            <strong>${UI.escapeHtml(item.name)}</strong>
            <span>Stock: ${item.stock} / Min: ${item.reorder_level}</span>
          </div>
          <button type="button" class="btn-outline ui-btn-sm" onclick="closeAllDropdowns(); openAdjustModal(${item.id}, '${UI.escapeHtml(item.name).replace(/'/g, "\\'")}', ${item.stock})">+</button>
        </div>
      `).join('');
    }
  }
}

function getChartPalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    primary: styles.getPropertyValue('--primary').trim() || '#0f766e',
    textMuted: styles.getPropertyValue('--text-muted').trim() || '#64748b',
    border: styles.getPropertyValue('--border-color').trim() || '#e2e8f0'
  };
}

function renderDashboardCharts(chartsData) {
  if (typeof Chart === 'undefined') return;
  const palette = getChartPalette();

  // 1. Monthly Revenue Chart
  const revCanvas = document.getElementById('revenueChart');
  if (revCanvas) {
    if (state.charts.revenue) state.charts.revenue.destroy();
    const revRows = [...(chartsData.revenue || [])].reverse();
    const labels = revRows.length ? revRows.map(r => r.sale_month) : ['No Data'];
    const values = revRows.length ? revRows.map(r => Number(r.total) || 0) : [0];

    state.charts.revenue = new Chart(revCanvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Revenue (₹)',
          data: values,
          borderColor: palette.primary,
          backgroundColor: 'rgba(15, 118, 110, 0.12)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 4,
          pointBackgroundColor: palette.primary
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: palette.textMuted } },
          y: { grid: { color: palette.border }, ticks: { color: palette.textMuted } }
        }
      }
    });
  }

  // 2. Category Stock Chart
  const catCanvas = document.getElementById('categoryChart');
  if (catCanvas) {
    if (state.charts.category) state.charts.category.destroy();
    const catRows = chartsData.category_stock || [];
    const labels = catRows.length ? catRows.map(c => c.category || 'Uncategorized') : ['No Stock'];
    const values = catRows.length ? catRows.map(c => Number(c.total_stock) || 0) : [1];
    const colors = ['#0f766e', '#1d4ed8', '#d97706', '#16a34a', '#0284c7', '#64748b'];

    state.charts.category = new Chart(catCanvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: catRows.length ? colors : [palette.border],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: palette.textMuted, boxWidth: 12, padding: 14 }
          }
        }
      }
    });
  }
}

// ================== PRODUCTS ==================
async function loadProducts() {
  const tbody = document.querySelector('#productsTable tbody');
  if (tbody) tbody.innerHTML = UI.SkeletonRows(8, 5);
  try {
    await fetchProductsData();
    renderProductsTable();
  } catch (e) {
    console.error('Products load error:', e);
    showToast('Failed to load products: ' + e.message, true);
  }
}

function sortRows(rows, key, dir) {
  return [...rows].sort((a, b) => {
    let va = a[key];
    let vb = b[key];
    if (['price', 'stock', 'reorder_level', 'id', 'qty', 'amount'].includes(key)) {
      va = Number(va) || 0;
      vb = Number(vb) || 0;
      return dir === 'asc' ? va - vb : vb - va;
    }
    va = String(va || '').toLowerCase();
    vb = String(vb || '').toLowerCase();
    return dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
  });
}

function renderProductsTable() {
  const search = (document.getElementById('productSearch')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('productCatFilter')?.value || '';
  const status = document.getElementById('productStatusFilter')?.value || '';
  const metaMap = getProductMetaMap();

  let filtered = state.products.filter(p => {
    const matchSearch = !search || (p.name || '').toLowerCase().includes(search) || (p.sku || '').toLowerCase().includes(search);
    const matchCat = !cat || p.category === cat;
    const matchStatus = !status || getStockStatusKey(p.stock, p.reorder_level) === status;
    return matchSearch && matchCat && matchStatus;
  });

  filtered = sortRows(filtered, state.productsView.sortKey, state.productsView.sortDir);

  const { page, pageSize } = state.productsView;
  const start = (page - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  UI.renderTable({
    tableSelector: '#productsTable',
    mobileSelector: '#productsMobileList',
    sortKey: state.productsView.sortKey,
    sortDir: state.productsView.sortDir,
    onSort: (key) => {
      if (state.productsView.sortKey === key) {
        state.productsView.sortDir = state.productsView.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.productsView.sortKey = key;
        state.productsView.sortDir = 'asc';
      }
      renderProductsTable();
    },
    columns: [
      { label: 'SKU', sortKey: 'sku', render: p => `<span class="font-mono">${UI.escapeHtml(p.sku)}</span>` },
      {
        label: 'Product',
        sortKey: 'name',
        render: p => {
          const meta = metaMap[p.sku] || {};
          const thumb = meta.image
            ? `<img src="${meta.image}" alt="" />`
            : `<i data-lucide="package" style="width:16px;height:16px;"></i>`;
          return `
            <div class="product-cell">
              <div class="product-thumb">${thumb}</div>
              <div>
                <strong>${UI.escapeHtml(p.name)}</strong>
                ${meta.unit ? `<div class="text-muted" style="font-size:0.75rem;">Unit: ${UI.escapeHtml(meta.unit)}</div>` : ''}
              </div>
            </div>
          `;
        }
      },
      { label: 'Category', sortKey: 'category', render: p => UI.escapeHtml(p.category || '—') },
      { label: 'Price', sortKey: 'price', render: p => `<strong>${formatCurrency(p.price)}</strong>` },
      { label: 'Stock', sortKey: 'stock', render: p => `<strong>${p.stock}</strong>` },
      { label: 'Status', render: p => getStockBadge(p.stock, p.reorder_level) },
      { label: 'Supplier', render: p => UI.escapeHtml(p.supplier_name || 'N/A') },
      {
        label: 'Actions',
        render: p => `
          <div class="action-btns">
            <button type="button" class="action-btn edit" title="Edit product" aria-label="Edit ${UI.escapeHtml(p.name)}" onclick="editProduct(${p.id})"><i data-lucide="edit-2"></i></button>
            <button type="button" class="action-btn delete" title="Delete product" aria-label="Delete ${UI.escapeHtml(p.name)}" onclick="deleteProduct(${p.id})"><i data-lucide="trash-2"></i></button>
          </div>
        `
      }
    ],
    rows: pageRows,
    emptyOptions: {
      icon: 'package',
      title: 'No products found',
      message: search || cat || status ? 'No products match your active filters.' : 'Add your first product to start tracking stock.',
      actionHtml: UI.Button({ label: 'Add Product', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openAddProductModal()"' })
    },
    mobileCardRenderer: p => `
      <div class="mobile-item-card">
        <div class="mobile-card-top">
          <div>
            <strong>${UI.escapeHtml(p.name)}</strong>
            <div class="text-muted font-mono" style="font-size:0.75rem;">${UI.escapeHtml(p.sku)} • ${UI.escapeHtml(p.category || '')}</div>
          </div>
          ${getStockBadge(p.stock, p.reorder_level)}
        </div>
        <div class="mobile-card-meta">
          <div>Price<strong>${formatCurrency(p.price)}</strong></div>
          <div>On Hand<strong>${p.stock} (Min: ${p.reorder_level})</strong></div>
        </div>
        <div class="mobile-card-actions">
          <button type="button" class="btn-outline ui-btn-sm" onclick="editProduct(${p.id})"><i data-lucide="edit-2"></i> Edit</button>
          <button type="button" class="btn-outline ui-btn-sm text-danger" onclick="deleteProduct(${p.id})"><i data-lucide="trash-2"></i> Delete</button>
        </div>
      </div>
    `
  });

  UI.renderPagination(document.getElementById('productsPagination'), {
    total: filtered.length,
    page,
    pageSize,
    onPageChange: (nextPage) => {
      state.productsView.page = nextPage;
      renderProductsTable();
    }
  });
}

function openAddProductModal() {
  const form = document.getElementById('productForm');
  UI.clearFormErrors(form);
  if (form) form.reset();
  document.getElementById('productModalTitle').innerText = 'Add Product';
  document.getElementById('saveProductBtn').removeAttribute('data-product-id');
  const preview = document.getElementById('pImagePreview');
  if (preview) {
    preview.innerHTML = `<i data-lucide="image"></i>`;
    preview.removeAttribute('data-image');
  }
  fetchSupplierOptions();
  UI.openModal('productModal');
  if (window.lucide) lucide.createIcons();
}

async function fetchSupplierOptions(selectId = 'pSupplier') {
  try {
    const suppliers = await fetchSuppliersData();
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const defaultLabel = selectId === 'poSupplier' ? '-- Direct Restock --' : '-- None --';
    sel.innerHTML = `<option value="">${defaultLabel}</option>` +
      suppliers.map(s => `<option value="${s.id}">${UI.escapeHtml(s.name)}</option>`).join('');
  } catch (e) {
    console.error('Supplier options fetch error:', e);
    showToast('Failed to load suppliers: ' + e.message, true);
  }
}

async function saveProduct() {
  const form = document.getElementById('productForm');
  UI.clearFormErrors(form);

  const productId = document.getElementById('saveProductBtn').getAttribute('data-product-id');
  const sku = document.getElementById('pSKU').value.trim();
  const name = document.getElementById('pName').value.trim();
  const priceRaw = document.getElementById('pPrice').value;
  const stockRaw = document.getElementById('pStock').value;

  let valid = true;
  if (!name) { UI.setFieldError('pName', 'Product name is required'); valid = false; }
  if (!sku) { UI.setFieldError('pSKU', 'SKU or barcode is required'); valid = false; }
  if (priceRaw === '' || parseFloat(priceRaw) < 0) { UI.setFieldError('pPrice', 'Enter a valid selling price'); valid = false; }
  if (stockRaw === '' || parseInt(stockRaw, 10) < 0) { UI.setFieldError('pStock', 'Enter a valid stock quantity'); valid = false; }
  if (!valid) return;

  const payload = {
    sku,
    name,
    category: document.getElementById('pCategory').value,
    price: parseFloat(priceRaw),
    stock: parseInt(stockRaw, 10),
    reorder_level: parseInt(document.getElementById('pReorder').value, 10) || 0,
    supplier_id: document.getElementById('pSupplier').value || null,
    description: document.getElementById('pDesc').value.trim()
  };

  // Save UI-only metadata (unit, purchase price, image preview) locally without altering DB schema
  const preview = document.getElementById('pImagePreview');
  saveProductMeta(sku, {
    unit: document.getElementById('pUnit')?.value || 'pcs',
    purchasePrice: document.getElementById('pPurchasePrice')?.value || '',
    image: preview?.getAttribute('data-image') || ''
  });

  try {
    let method = 'POST';
    const url = API_BASE + 'products.php';
    if (productId) {
      method = 'PUT';
      payload.id = parseInt(productId, 10);
    }

    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showToast(productId ? 'Product updated successfully!' : 'Product saved successfully!');
      UI.closeModal('productModal');
      document.getElementById('saveProductBtn').removeAttribute('data-product-id');
      await fetchProductsData();
      if (state.currentPage === 'products') renderProductsTable();
      else if (state.currentPage === 'inventory') renderInventoryTable();
      else if (state.currentPage === 'dashboard') loadDashboard();
    } else {
      showToast(data.error || 'Failed to save product', true);
    }
  } catch (e) {
    showToast('Network error while saving product', true);
  }
}

async function editProduct(id) {
  try {
    await fetchSupplierOptions('pSupplier');
    const res = await apiFetch(API_BASE + `products.php?id=${id}`);
    const data = await res.json();
    const p = (data.data || []).find(item => Number(item.id) === Number(id)) || (data.data && data.data[0]);
    if (p) {
      const form = document.getElementById('productForm');
      UI.clearFormErrors(form);
      document.getElementById('productModalTitle').innerText = 'Edit Product';
      document.getElementById('pSKU').value = p.sku;
      document.getElementById('pName').value = p.name;
      document.getElementById('pCategory').value = p.category;
      document.getElementById('pPrice').value = p.price;
      document.getElementById('pStock').value = p.stock;
      document.getElementById('pReorder').value = p.reorder_level;
      document.getElementById('pSupplier').value = p.supplier_id || '';
      document.getElementById('pDesc').value = p.description || '';

      const meta = getProductMetaMap()[p.sku] || {};
      if (document.getElementById('pUnit')) document.getElementById('pUnit').value = meta.unit || 'pcs';
      if (document.getElementById('pPurchasePrice')) document.getElementById('pPurchasePrice').value = meta.purchasePrice || '';
      const preview = document.getElementById('pImagePreview');
      if (preview) {
        if (meta.image) {
          preview.innerHTML = `<img src="${meta.image}" alt="Product preview" />`;
          preview.setAttribute('data-image', meta.image);
        } else {
          preview.innerHTML = `<i data-lucide="image"></i>`;
          preview.removeAttribute('data-image');
        }
      }

      document.getElementById('saveProductBtn').setAttribute('data-product-id', id);
      UI.openModal('productModal');
      if (window.lucide) lucide.createIcons();
    }
  } catch (e) {
    showToast('Failed to load product.', true);
  }
}

async function deleteProduct(id) {
  const confirmed = await UI.ConfirmDialog({
    title: 'Delete Product',
    message: 'Are you sure you want to delete this product? Related sales records may also be affected.',
    confirmLabel: 'Delete Product',
    variant: 'danger'
  });
  if (!confirmed) return;

  try {
    const res = await apiFetch(API_BASE + 'products.php', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Product deleted.');
      loadProducts();
    } else {
      showToast(data.error || 'Failed to delete product', true);
    }
  } catch (e) {
    showToast('Error deleting product', true);
  }
}

// ================== INVENTORY ==================
async function loadInventory() {
  const tbody = document.querySelector('#inventoryTable tbody');
  if (tbody) tbody.innerHTML = UI.SkeletonRows(8, 5);
  try {
    await fetchProductsData();
    renderInventoryTable();
  } catch (e) {
    console.error('Inventory load error:', e);
    showToast('Failed to load inventory: ' + e.message, true);
  }
}

function getFilteredInventory() {
  const search = (document.getElementById('invSearch')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('invCatFilter')?.value || '';
  const status = document.getElementById('invStatusFilter')?.value || '';

  return state.products.filter(p => {
    const matchSearch = !search || (p.name || '').toLowerCase().includes(search) || (p.sku || '').toLowerCase().includes(search);
    const matchCat = !cat || p.category === cat;
    const matchStatus = !status || getStockStatusKey(p.stock, p.reorder_level) === status;
    return matchSearch && matchCat && matchStatus;
  });
}

function renderInventoryTable() {
  let filtered = getFilteredInventory();
  filtered = sortRows(filtered, state.inventoryView.sortKey, state.inventoryView.sortDir);

  const { page, pageSize } = state.inventoryView;
  const start = (page - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  UI.renderTable({
    tableSelector: '#inventoryTable',
    mobileSelector: '#inventoryMobileList',
    sortKey: state.inventoryView.sortKey,
    sortDir: state.inventoryView.sortDir,
    onSort: (key) => {
      if (state.inventoryView.sortKey === key) {
        state.inventoryView.sortDir = state.inventoryView.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.inventoryView.sortKey = key;
        state.inventoryView.sortDir = 'asc';
      }
      renderInventoryTable();
    },
    columns: [
      { label: 'SKU', sortKey: 'sku', render: p => `<span class="font-mono">${UI.escapeHtml(p.sku)}</span>` },
      { label: 'Product', sortKey: 'name', render: p => `<strong>${UI.escapeHtml(p.name)}</strong>` },
      { label: 'Category', sortKey: 'category', render: p => UI.escapeHtml(p.category || '—') },
      { label: 'On Hand', sortKey: 'stock', render: p => `<strong>${p.stock}</strong>` },
      { label: 'Reorder Lvl', sortKey: 'reorder_level', render: p => p.reorder_level },
      { label: 'Status', render: p => getStockBadge(p.stock, p.reorder_level) },
      { label: 'Unit Price', sortKey: 'price', render: p => formatCurrency(p.price) },
      {
        label: 'Actions',
        render: p => `
          <div class="action-btns">
            <button type="button" class="btn-outline ui-btn-sm" onclick="openAdjustModal(${p.id}, '${UI.escapeHtml(p.name).replace(/'/g, "\\'")}', ${p.stock})">
              Adjust
            </button>
          </div>
        `
      }
    ],
    rows: pageRows,
    emptyOptions: {
      icon: 'warehouse',
      title: 'No inventory records',
      message: 'Add products or clear your filters to view inventory stock levels.',
      actionHtml: UI.Button({ label: 'Add Item', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openAddProductModal()"' })
    },
    mobileCardRenderer: p => `
      <div class="mobile-item-card">
        <div class="mobile-card-top">
          <div>
            <strong>${UI.escapeHtml(p.name)}</strong>
            <div class="text-muted font-mono" style="font-size:0.75rem;">${UI.escapeHtml(p.sku)} • ${UI.escapeHtml(p.category || '')}</div>
          </div>
          ${getStockBadge(p.stock, p.reorder_level)}
        </div>
        <div class="mobile-card-meta">
          <div>On Hand<strong>${p.stock}</strong></div>
          <div>Reorder Level<strong>${p.reorder_level}</strong></div>
        </div>
        <div class="mobile-card-actions">
          <button type="button" class="btn-outline ui-btn-sm" onclick="openAdjustModal(${p.id}, '${UI.escapeHtml(p.name).replace(/'/g, "\\'")}', ${p.stock})">
            <i data-lucide="sliders-horizontal"></i> Adjust Stock
          </button>
        </div>
      </div>
    `
  });

  UI.renderPagination(document.getElementById('inventoryPagination'), {
    total: filtered.length,
    page,
    pageSize,
    onPageChange: (nextPage) => {
      state.inventoryView.page = nextPage;
      renderInventoryTable();
    }
  });
}

function exportInventoryCsv() {
  const rows = getFilteredInventory();
  if (!rows.length) {
    showToast('No inventory rows to export', true);
    return;
  }
  const headers = ['SKU', 'Product', 'Category', 'On Hand', 'Reorder Level', 'Status', 'Price'];
  const csvLines = [headers.join(',')].concat(
    rows.map(p => {
      const statusText = p.stock <= 0 ? 'Out of Stock' : (p.stock <= p.reorder_level ? 'Low Stock' : 'In Stock');
      return [p.sku, p.name, p.category, p.stock, p.reorder_level, statusText, p.price]
        .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',');
    })
  );
  downloadFile(csvLines.join('\n'), `inventrack-inventory-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  showToast('Inventory exported to CSV');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

let currentAdjProductId = null;
function openAdjustModal(id, name, currentStock = null) {
  currentAdjProductId = id;
  const prod = state.products.find(p => Number(p.id) === Number(id));
  const stockVal = currentStock !== null ? currentStock : (prod ? prod.stock : 0);
  state.currentAdjProduct = { id, name, stock: stockVal };

  document.getElementById('stockAdjProduct').innerText = name;
  document.getElementById('adjQty').value = 1;
  document.getElementById('adjType').value = 'add';
  document.getElementById('adjReason').value = '';
  const pill = document.getElementById('stockPreviewPill');
  if (pill) {
    pill.innerHTML = `Current: <strong>${stockVal}</strong> → Projected: <strong style="color:var(--primary);">${Number(stockVal) + 1}</strong>`;
  }
  UI.openModal('stockModal');
}

async function saveStockAdj() {
  const payload = {
    product_id: currentAdjProductId,
    qty: parseInt(document.getElementById('adjQty').value, 10),
    type: document.getElementById('adjType').value,
    reason: document.getElementById('adjReason').value.trim()
  };

  if (!payload.qty || payload.qty < 1) {
    showToast('Quantity must be at least 1', true);
    return;
  }

  try {
    const res = await apiFetch(API_BASE + 'inventory.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showToast('Stock adjusted successfully!');
      UI.closeModal('stockModal');
      if (state.currentPage === 'dashboard') loadDashboard();
      else loadInventory();
    } else {
      showToast(data.error || 'Adjustment failed', true);
    }
  } catch (e) {
    showToast('Error adjusting stock', true);
  }
}

// ================== PURCHASES (USES api/inventory.php) ==================
function loadPurchasesListFromStorage() {
  try {
    state.purchases = JSON.parse(localStorage.getItem(getUserStorageKey('inv_purchases')) || '[]');
  } catch (e) {
    state.purchases = [];
  }
}

async function loadPurchases() {
  loadPurchasesListFromStorage();
  try {
    await Promise.all([fetchProductsData(), fetchSuppliersData()]);
    const supSel = document.getElementById('purchaseSupplierFilter');
    if (supSel) {
      const cur = supSel.value;
      supSel.innerHTML = `<option value="">All Suppliers</option>` +
        state.suppliers.map(s => `<option value="${UI.escapeHtml(s.name)}">${UI.escapeHtml(s.name)}</option>`).join('');
      supSel.value = cur;
    }
    renderPurchasesTable();
  } catch (e) {
    showToast('Failed to load purchases data', true);
  }
}

function renderPurchasesTable() {
  const search = (document.getElementById('purchaseSearch')?.value || '').trim().toLowerCase();
  const supFilter = document.getElementById('purchaseSupplierFilter')?.value || '';

  const filtered = state.purchases.filter(po => {
    const itemsText = (po.items || []).map(i => i.productName).join(' ').toLowerCase();
    const matchSearch = !search || (po.poNumber || '').toLowerCase().includes(search) || (po.supplierName || '').toLowerCase().includes(search) || itemsText.includes(search);
    const matchSup = !supFilter || po.supplierName === supFilter;
    return matchSearch && matchSup;
  });

  const totalUnits = filtered.reduce((sum, po) => sum + (Number(po.totalQty) || 0), 0);
  const totalCost = filtered.reduce((sum, po) => sum + (Number(po.totalAmount) || 0), 0);
  document.getElementById('p-total-orders').innerText = filtered.length;
  document.getElementById('p-total-units').innerText = totalUnits;
  document.getElementById('p-total-cost').innerText = formatCurrency(totalCost);

  const { page, pageSize } = state.purchasesView;
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  UI.renderTable({
    tableSelector: '#purchasesTable',
    mobileSelector: '#purchasesMobileList',
    columns: [
      { label: 'PO #', render: po => `<span class="font-mono"><strong>${UI.escapeHtml(po.poNumber)}</strong></span>` },
      { label: 'Supplier', render: po => UI.escapeHtml(po.supplierName || 'Direct Restock') },
      { label: 'Items', render: po => UI.escapeHtml((po.items || []).map(i => `${i.productName} ×${i.qty}`).join(', ')) },
      { label: 'Total Qty', render: po => po.totalQty },
      { label: 'Est. Total', render: po => `<strong>${formatCurrency(po.totalAmount)}</strong>` },
      { label: 'Date', render: po => UI.escapeHtml(po.date) },
      {
        label: 'Actions',
        render: po => `<button type="button" class="action-btn" title="Print Purchase Slip" onclick="openPurchaseInvoice('${UI.escapeHtml(po.poNumber)}')"><i data-lucide="printer"></i></button>`
      }
    ],
    rows: pageRows,
    emptyOptions: {
      icon: 'shopping-bag',
      title: 'No purchase orders recorded',
      message: 'Receive new inventory from suppliers with multi-item purchase entry.',
      actionHtml: UI.Button({ label: 'Record Purchase', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openPurchaseModal()"' })
    },
    mobileCardRenderer: po => `
      <div class="mobile-item-card">
        <div class="mobile-card-top">
          <div>
            <strong>${UI.escapeHtml(po.poNumber)}</strong>
            <div class="text-muted" style="font-size:0.78rem;">${UI.escapeHtml(po.supplierName || 'Direct Restock')} • ${UI.escapeHtml(po.date)}</div>
          </div>
          <strong>${formatCurrency(po.totalAmount)}</strong>
        </div>
        <div class="text-muted" style="font-size:0.8rem;">${UI.escapeHtml((po.items || []).map(i => `${i.productName} ×${i.qty}`).join(', '))}</div>
        <div class="mobile-card-actions">
          <button type="button" class="btn-outline ui-btn-sm" onclick="openPurchaseInvoice('${UI.escapeHtml(po.poNumber)}')"><i data-lucide="printer"></i> Print Slip</button>
        </div>
      </div>
    `
  });

  UI.renderPagination(document.getElementById('purchasesPagination'), {
    total: filtered.length,
    page,
    pageSize,
    onPageChange: (nextPage) => {
      state.purchasesView.page = nextPage;
      renderPurchasesTable();
    }
  });
}

async function openPurchaseModal() {
  await Promise.all([fetchProductsData(), fetchSupplierOptions('poSupplier')]);
  const form = document.getElementById('purchaseForm');
  if (form) form.reset();
  const poDate = document.getElementById('poDate');
  if (poDate) poDate.valueAsDate = new Date();
  const list = document.getElementById('purchaseLineItems');
  if (list) list.innerHTML = '';
  addPurchaseLineRow();
  UI.openModal('purchaseModal');
}

function addPurchaseLineRow() {
  const list = document.getElementById('purchaseLineItems');
  if (!list) return;
  const options = state.products.length
    ? state.products.map(p => `<option value="${p.id}" data-price="${p.price}">${UI.escapeHtml(p.name)} (${UI.escapeHtml(p.sku)}) — Stock: ${p.stock}</option>`).join('')
    : '<option value="">No products available</option>';

  const row = document.createElement('div');
  row.className = 'line-item-row';
  const defaultPrice = state.products[0] ? Number(state.products[0].price).toFixed(2) : '0.00';
  row.innerHTML = `
    <select class="ui-input po-line-product">${options}</select>
    <input type="number" class="ui-input po-line-qty" min="1" value="1" aria-label="Quantity" />
    <input type="number" class="ui-input po-line-cost" min="0" step="0.01" value="${defaultPrice}" aria-label="Unit cost" />
    <div class="line-item-total">${formatCurrency(defaultPrice)}</div>
    <button type="button" class="action-btn delete" title="Remove row" aria-label="Remove item"><i data-lucide="trash-2"></i></button>
  `;

  const prodSel = row.querySelector('.po-line-product');
  const qtyInp = row.querySelector('.po-line-qty');
  const costInp = row.querySelector('.po-line-cost');
  const removeBtn = row.querySelector('.delete');

  prodSel.addEventListener('change', () => {
    const opt = prodSel.selectedOptions[0];
    if (opt && opt.dataset.price) costInp.value = Number(opt.dataset.price).toFixed(2);
    recalcPurchaseTotals();
  });
  qtyInp.addEventListener('input', recalcPurchaseTotals);
  costInp.addEventListener('input', recalcPurchaseTotals);
  removeBtn.addEventListener('click', () => {
    if (list.children.length > 1) {
      row.remove();
      recalcPurchaseTotals();
    }
  });

  list.appendChild(row);
  if (window.lucide) lucide.createIcons();
  recalcPurchaseTotals();
}

function recalcPurchaseTotals() {
  let grand = 0;
  document.querySelectorAll('#purchaseLineItems .line-item-row').forEach(row => {
    const qty = Math.max(0, parseInt(row.querySelector('.po-line-qty').value, 10) || 0);
    const cost = Math.max(0, parseFloat(row.querySelector('.po-line-cost').value) || 0);
    const total = qty * cost;
    row.querySelector('.line-item-total').textContent = formatCurrency(total);
    grand += total;
  });
  const totalEl = document.getElementById('purchaseGrandTotal');
  if (totalEl) totalEl.textContent = formatCurrency(grand);
}

async function savePurchase() {
  const rows = Array.from(document.querySelectorAll('#purchaseLineItems .line-item-row'));
  const supSel = document.getElementById('poSupplier');
  const supplierName = supSel && supSel.value ? supSel.selectedOptions[0].textContent : 'Direct Restock';
  const date = document.getElementById('poDate').value || new Date().toISOString().slice(0, 10);
  const notes = document.getElementById('poNotes').value.trim();

  const items = [];
  for (const row of rows) {
    const prodSel = row.querySelector('.po-line-product');
    const productId = parseInt(prodSel.value, 10);
    const qty = parseInt(row.querySelector('.po-line-qty').value, 10);
    const cost = parseFloat(row.querySelector('.po-line-cost').value) || 0;
    const prod = state.products.find(p => Number(p.id) === productId);
    if (!productId || !qty || qty < 1) {
      showToast('Please select valid products and quantities', true);
      return;
    }
    items.push({ productId, productName: prod ? prod.name : 'Item', sku: prod ? prod.sku : '', qty, cost, subtotal: qty * cost });
  }

  try {
    const reasonText = `Purchase (${supplierName})${notes ? ' - ' + notes : ''}`;
    for (const item of items) {
      const res = await apiFetch(API_BASE + 'inventory.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: item.productId,
          qty: item.qty,
          type: 'add',
          reason: reasonText
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to update stock');
    }

    loadPurchasesListFromStorage();
    const poRecord = {
      poNumber: 'PO-' + String(state.purchases.length + 1).padStart(4, '0'),
      supplierName,
      date,
      notes,
      items,
      totalQty: items.reduce((s, i) => s + i.qty, 0),
      totalAmount: items.reduce((s, i) => s + i.subtotal, 0)
    };
    state.purchases.unshift(poRecord);
    localStorage.setItem(getUserStorageKey('inv_purchases'), JSON.stringify(state.purchases));

    showToast('Stock received & purchase recorded!');
    UI.closeModal('purchaseModal');
    if (state.currentPage === 'purchases') loadPurchases();
    else if (state.currentPage === 'dashboard') loadDashboard();
    else if (state.currentPage === 'inventory') loadInventory();
  } catch (e) {
    showToast(e.message || 'Failed to record purchase', true);
  }
}

function openPurchaseInvoice(poNumber) {
  loadPurchasesListFromStorage();
  const po = state.purchases.find(p => p.poNumber === poNumber);
  if (!po) return;
  const biz = getBusinessProfile();
  const html = `
    <div class="invoice-top">
      <div>
        <h2 style="color:#0f766e; margin-bottom:4px;">${UI.escapeHtml(biz.name || 'InvenTrack Store')}</h2>
        <div style="font-size:0.85rem; color:#475569;">${UI.escapeHtml(biz.address || '')}</div>
        <div style="font-size:0.85rem; color:#475569;">${UI.escapeHtml(biz.phone || '')}</div>
      </div>
      <div style="text-align:right;">
        <h3 style="text-transform:uppercase; letter-spacing:0.06em;">Purchase Order</h3>
        <div style="font-size:0.9rem;"><strong>${UI.escapeHtml(po.poNumber)}</strong></div>
        <div style="font-size:0.85rem; color:#475569;">Date: ${UI.escapeHtml(po.date)}</div>
      </div>
    </div>
    <div style="margin-bottom:14px; font-size:0.9rem;">
      <strong>Supplier:</strong> ${UI.escapeHtml(po.supplierName)}<br/>
      ${po.notes ? `<strong>Notes:</strong> ${UI.escapeHtml(po.notes)}` : ''}
    </div>
    <table class="invoice-table">
      <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Cost</th><th style="text-align:right;">Subtotal</th></tr></thead>
      <tbody>
        ${po.items.map(i => `
          <tr>
            <td>${UI.escapeHtml(i.productName)}</td>
            <td>${UI.escapeHtml(i.sku)}</td>
            <td>${i.qty}</td>
            <td>${formatCurrency(i.cost)}</td>
            <td style="text-align:right;">${formatCurrency(i.subtotal)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="invoice-totals">
      <div>Total Units: <strong>${po.totalQty}</strong></div>
      <div class="invoice-grand-total">Total: ${formatCurrency(po.totalAmount)}</div>
    </div>
  `;
  document.getElementById('invoiceModalTitle').innerText = `Purchase Order ${po.poNumber}`;
  document.getElementById('invoiceSheetContent').innerHTML = html;
  UI.openModal('invoiceModal');
}

// ================== SALES ==================
async function loadSales() {
  const tbody = document.querySelector('#salesTable tbody');
  if (tbody) tbody.innerHTML = UI.SkeletonRows(7, 5);
  try {
    await fetchSalesData();
    renderSalesTable();
  } catch (e) {
    console.error('Sales load error:', e);
    showToast('Failed to load sales: ' + e.message, true);
  }
}

function renderSalesTable() {
  const search = (document.getElementById('salesSearch')?.value || '').trim().toLowerCase();
  const dateFilter = document.getElementById('salesDateFilter')?.value || '';

  let filtered = state.sales.filter(s => {
    const matchSearch = !search || (s.customer || '').toLowerCase().includes(search) ||
      (s.product_name || '').toLowerCase().includes(search) ||
      (s.sku || '').toLowerCase().includes(search);
    const matchDate = !dateFilter || (s.sale_date || '').includes(dateFilter);
    return matchSearch && matchDate;
  });

  // Update mini KPIs
  const totalOrders = filtered.length;
  const totalRev = filtered.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const avgOrder = totalOrders > 0 ? totalRev / totalOrders : 0;
  document.getElementById('s-total-orders').innerText = totalOrders;
  document.getElementById('s-total-rev').innerText = formatCurrency(totalRev);
  document.getElementById('s-avg-order').innerText = formatCurrency(avgOrder);

  filtered = sortRows(filtered, state.salesView.sortKey, state.salesView.sortDir);
  const { page, pageSize } = state.salesView;
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  UI.renderTable({
    tableSelector: '#salesTable',
    mobileSelector: '#salesMobileList',
    sortKey: state.salesView.sortKey,
    sortDir: state.salesView.sortDir,
    onSort: (key) => {
      if (state.salesView.sortKey === key) {
        state.salesView.sortDir = state.salesView.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.salesView.sortKey = key;
        state.salesView.sortDir = 'desc';
      }
      renderSalesTable();
    },
    columns: [
      { label: 'Order ID', sortKey: 'id', render: s => `<span class="font-mono"><strong>#ORD-${String(s.id).padStart(4, '0')}</strong></span>` },
      { label: 'Product', sortKey: 'product_name', render: s => `<strong>${UI.escapeHtml(s.product_name)}</strong><div class="text-muted font-mono" style="font-size:0.75rem;">${UI.escapeHtml(s.sku)}</div>` },
      { label: 'Customer', sortKey: 'customer', render: s => UI.escapeHtml(s.customer) },
      { label: 'Qty', sortKey: 'qty', render: s => s.qty },
      { label: 'Amount', sortKey: 'amount', render: s => `<strong>${formatCurrency(s.amount)}</strong>` },
      { label: 'Date', sortKey: 'sale_date', render: s => UI.escapeHtml(s.sale_date) },
      {
        label: 'Actions',
        render: s => `
          <button type="button" class="action-btn" title="View / Print Invoice" aria-label="View invoice for order ${s.id}" onclick="openInvoiceModal(${s.id})">
            <i data-lucide="printer"></i>
          </button>
        `
      }
    ],
    rows: pageRows,
    emptyOptions: {
      icon: 'shopping-cart',
      title: 'No sales recorded',
      message: search || dateFilter ? 'Try clearing your search or date filter.' : 'Record your first sale to start tracking revenue and invoices.',
      actionHtml: UI.Button({ label: 'Record Sale', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openSaleModal()"' })
    },
    mobileCardRenderer: s => `
      <div class="mobile-item-card">
        <div class="mobile-card-top">
          <div>
            <strong>#ORD-${String(s.id).padStart(4, '0')} • ${UI.escapeHtml(s.customer)}</strong>
            <div class="text-muted" style="font-size:0.78rem;">${UI.escapeHtml(s.product_name)} (×${s.qty})</div>
          </div>
          <strong>${formatCurrency(s.amount)}</strong>
        </div>
        <div class="mobile-card-meta">
          <div>Date<strong>${UI.escapeHtml(s.sale_date)}</strong></div>
          <div>SKU<strong>${UI.escapeHtml(s.sku)}</strong></div>
        </div>
        <div class="mobile-card-actions">
          <button type="button" class="btn-outline ui-btn-sm" onclick="openInvoiceModal(${s.id})"><i data-lucide="printer"></i> Invoice</button>
        </div>
      </div>
    `
  });

  UI.renderPagination(document.getElementById('salesPagination'), {
    total: filtered.length,
    page,
    pageSize,
    onPageChange: (nextPage) => {
      state.salesView.page = nextPage;
      renderSalesTable();
    }
  });
}

async function openSaleModal(prefillCustomer = '') {
  await Promise.all([fetchProductsData(), fetchSalesData().catch(() => [])]);
  const form = document.getElementById('saleForm');
  UI.clearFormErrors(form);
  if (form) form.reset();

  const dateInput = document.getElementById('sDate');
  if (dateInput) dateInput.valueAsDate = new Date();
  const custInput = document.getElementById('sCustomer');
  if (custInput && prefillCustomer) custInput.value = prefillCustomer;

  // Populate customer suggestions datalist
  const datalist = document.getElementById('customerSuggestions');
  if (datalist) {
    const names = Array.from(new Set(state.sales.map(s => s.customer).filter(Boolean)));
    datalist.innerHTML = names.map(n => `<option value="${UI.escapeHtml(n)}">`).join('');
  }

  // Keep legacy select synced
  await fetchProductOptions();

  const list = document.getElementById('saleLineItems');
  if (list) list.innerHTML = '';
  addSaleLineRow();
  UI.openModal('saleModal');
}

function addSaleLineRow() {
  const list = document.getElementById('saleLineItems');
  if (!list) return;
  const availableProducts = state.products.filter(p => Number(p.stock) > 0);
  const pool = availableProducts.length ? availableProducts : state.products;
  const options = pool.length
    ? pool.map(p => `<option value="${p.id}" data-price="${p.price}" data-stock="${p.stock}">${UI.escapeHtml(p.name)} (Stock: ${p.stock} • ${formatCurrency(p.price)})</option>`).join('')
    : '<option value="">No products available</option>';

  const firstPrice = pool[0] ? Number(pool[0].price).toFixed(2) : '0.00';
  const row = document.createElement('div');
  row.className = 'line-item-row';
  row.innerHTML = `
    <select class="ui-input sale-line-product">${options}</select>
    <input type="number" class="ui-input sale-line-qty" min="1" value="1" aria-label="Quantity" />
    <input type="text" class="ui-input sale-line-price" value="${formatCurrency(firstPrice)}" readonly aria-label="Unit price" />
    <div class="line-item-total">${formatCurrency(firstPrice)}</div>
    <button type="button" class="action-btn delete" title="Remove row" aria-label="Remove line item"><i data-lucide="trash-2"></i></button>
  `;

  const prodSel = row.querySelector('.sale-line-product');
  const qtyInp = row.querySelector('.sale-line-qty');
  const priceInp = row.querySelector('.sale-line-price');
  const removeBtn = row.querySelector('.delete');

  prodSel.addEventListener('change', () => {
    const opt = prodSel.selectedOptions[0];
    const unitPrice = opt ? Number(opt.dataset.price || 0) : 0;
    priceInp.value = formatCurrency(unitPrice);
    recalcSaleTotals();
  });
  qtyInp.addEventListener('input', recalcSaleTotals);
  removeBtn.addEventListener('click', () => {
    if (list.children.length > 1) {
      row.remove();
      recalcSaleTotals();
    }
  });

  list.appendChild(row);
  if (window.lucide) lucide.createIcons();
  recalcSaleTotals();
}

function recalcSaleTotals() {
  let grand = 0;
  document.querySelectorAll('#saleLineItems .line-item-row').forEach(row => {
    const opt = row.querySelector('.sale-line-product').selectedOptions[0];
    const price = opt ? Number(opt.dataset.price || 0) : 0;
    const qty = Math.max(0, parseInt(row.querySelector('.sale-line-qty').value, 10) || 0);
    const total = price * qty;
    row.querySelector('.line-item-total').textContent = formatCurrency(total);
    grand += total;
  });
  const totalEl = document.getElementById('saleGrandTotal');
  if (totalEl) totalEl.textContent = formatCurrency(grand);
}

async function fetchProductOptions() {
  try {
    if (state.products.length === 0) await fetchProductsData();
    const sel = document.getElementById('sProduct');
    if (!sel) return;
    if (!state.products.length) {
      sel.innerHTML = '<option value="">No products available</option>';
      return;
    }
    sel.innerHTML = state.products.map(p => `<option value="${p.id}">${UI.escapeHtml(p.name)} (Stock: ${p.stock})</option>`).join('');
  } catch (e) {
    console.error('Product options fetch error:', e);
  }
}

async function saveSale(openInvoiceAfter = false) {
  const form = document.getElementById('saleForm');
  UI.clearFormErrors(form);

  const customer = document.getElementById('sCustomer').value.trim();
  const sale_date = document.getElementById('sDate').value;
  const notes = document.getElementById('sNotes').value.trim();

  let valid = true;
  if (!customer) { UI.setFieldError('sCustomer', 'Customer name is required'); valid = false; }
  if (!sale_date) { UI.setFieldError('sDate', 'Sale date is required'); valid = false; }
  if (!valid) return;

  const lineRows = Array.from(document.querySelectorAll('#saleLineItems .line-item-row'));
  const items = [];
  for (const row of lineRows) {
    const prodSel = row.querySelector('.sale-line-product');
    const product_id = prodSel.value;
    const qty = parseInt(row.querySelector('.sale-line-qty').value, 10);
    const prod = state.products.find(p => String(p.id) === String(product_id));
    if (!product_id || !qty || qty < 1) {
      showToast('Select a valid product and quantity', true);
      return;
    }
    if (prod && Number(prod.stock) < qty) {
      showToast(`Insufficient stock for ${prod.name} (Available: ${prod.stock})`, true);
      return;
    }
    items.push({ product_id, qty, prod });
  }

  try {
    const createdIds = [];
    for (const item of items) {
      const res = await apiFetch(API_BASE + 'sales.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: item.product_id,
          customer,
          qty: item.qty,
          sale_date,
          notes
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to record sale');
      createdIds.push(data.id);
    }

    showToast(items.length > 1 ? `${items.length} sale items recorded!` : 'Sale recorded successfully!');
    UI.closeModal('saleModal');

    await Promise.all([fetchSalesData(), fetchProductsData()]);
    if (state.currentPage === 'sales') renderSalesTable();
    else if (state.currentPage === 'dashboard') loadDashboard();
    else if (state.currentPage === 'customers') renderCustomersTable();

    if (openInvoiceAfter && createdIds.length) {
      renderMultiItemInvoice({
        invoiceNo: `#ORD-${String(createdIds[0]).padStart(4, '0')}`,
        customer,
        date: sale_date,
        notes,
        items: items.map(i => ({
          name: i.prod ? i.prod.name : 'Product',
          sku: i.prod ? i.prod.sku : '',
          qty: i.qty,
          unitPrice: i.prod ? Number(i.prod.price) : 0,
          amount: i.prod ? Number(i.prod.price) * i.qty : 0
        }))
      });
    }
  } catch (e) {
    showToast(e.message || 'Failed to record sale', true);
  }
}

function openInvoiceModal(saleId) {
  const sale = state.sales.find(s => Number(s.id) === Number(saleId));
  if (!sale) return;
  const unitPrice = sale.qty > 0 ? Number(sale.amount) / Number(sale.qty) : Number(sale.amount);
  renderMultiItemInvoice({
    invoiceNo: `#ORD-${String(sale.id).padStart(4, '0')}`,
    customer: sale.customer,
    date: sale.sale_date,
    notes: sale.notes,
    items: [{
      name: sale.product_name,
      sku: sale.sku,
      qty: sale.qty,
      unitPrice,
      amount: Number(sale.amount)
    }]
  });
}

function renderMultiItemInvoice({ invoiceNo, customer, date, notes, items }) {
  const biz = getBusinessProfile();
  const total = items.reduce((s, i) => s + Number(i.amount || 0), 0);
  const html = `
    <div class="invoice-top">
      <div>
        <h2 style="color:#0f766e; margin-bottom:4px;">${UI.escapeHtml(biz.name || 'InvenTrack Store')}</h2>
        <div style="font-size:0.85rem; color:#475569;">${UI.escapeHtml(biz.address || '')}</div>
        <div style="font-size:0.85rem; color:#475569;">${UI.escapeHtml(biz.phone || '')}</div>
      </div>
      <div style="text-align:right;">
        <h3 style="text-transform:uppercase; letter-spacing:0.06em;">Invoice</h3>
        <div style="font-size:0.95rem;"><strong>${UI.escapeHtml(invoiceNo)}</strong></div>
        <div style="font-size:0.85rem; color:#475569;">Date: ${UI.escapeHtml(date || '')}</div>
      </div>
    </div>
    <div style="margin-bottom:14px; font-size:0.9rem;">
      <strong>Billed To:</strong> ${UI.escapeHtml(customer || 'Walk-in Customer')}<br/>
      ${notes ? `<strong>Notes:</strong> ${UI.escapeHtml(notes)}` : ''}
    </div>
    <table class="invoice-table">
      <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        ${items.map(i => `
          <tr>
            <td><strong>${UI.escapeHtml(i.name)}</strong></td>
            <td>${UI.escapeHtml(i.sku)}</td>
            <td>${i.qty}</td>
            <td>${formatCurrency(i.unitPrice)}</td>
            <td style="text-align:right;">${formatCurrency(i.amount)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="invoice-totals">
      <div>Subtotal: <strong>${formatCurrency(total)}</strong></div>
      <div class="invoice-grand-total">Grand Total: ${formatCurrency(total)}</div>
    </div>
  `;
  document.getElementById('invoiceModalTitle').innerText = `Invoice ${invoiceNo}`;
  document.getElementById('invoiceSheetContent').innerHTML = html;
  UI.openModal('invoiceModal');
}

// ================== SUPPLIERS ==================
async function loadSuppliers() {
  const grid = document.getElementById('supplierGrid');
  if (grid) grid.innerHTML = UI.SkeletonCards(4);
  try {
    await fetchSuppliersData();
    renderSuppliersGrid();
  } catch (e) {
    console.error('Suppliers load error:', e);
    showToast('Failed to load suppliers: ' + e.message, true);
  }
}

function renderSuppliersGrid() {
  const grid = document.getElementById('supplierGrid');
  if (!grid) return;

  const search = (document.getElementById('supSearch')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('supCatFilter')?.value || '';

  const filtered = state.suppliers.filter(s => {
    const matchSearch = !search || (s.name || '').toLowerCase().includes(search) ||
      (s.contact || '').toLowerCase().includes(search) || (s.email || '').toLowerCase().includes(search);
    const matchCat = !cat || s.category === cat;
    return matchSearch && matchCat;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="ui-card" style="grid-column:1/-1;">${UI.EmptyState({
      icon: 'truck',
      title: 'No suppliers found',
      message: search || cat ? 'Try adjusting your supplier filters.' : 'Add your suppliers to link products and track restock orders.',
      actionHtml: UI.Button({ label: 'Add Supplier', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openAddSupplierModal()"' })
    })}</div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(s => `
    <div class="supplier-card">
      <div class="sup-header">
        <div>
          <div class="sup-name">${UI.escapeHtml(s.name)}</div>
          <div class="sup-contact">${UI.escapeHtml(s.contact || '')}</div>
        </div>
        <div class="action-btns">
          <button type="button" class="action-btn edit" title="Edit supplier" onclick="editSupplier(${s.id})"><i data-lucide="edit-2"></i></button>
          <button type="button" class="action-btn delete" title="Delete supplier" onclick="deleteSupplier(${s.id})"><i data-lucide="trash-2"></i></button>
        </div>
      </div>
      ${s.category ? `<div>${UI.Badge({ text: s.category, variant: 'info' })}</div>` : ''}
      <div class="sup-details">
        <div><i data-lucide="mail"></i> ${UI.escapeHtml(s.email || 'N/A')}</div>
        <div><i data-lucide="phone"></i> ${UI.escapeHtml(s.phone || 'N/A')}</div>
        <div><i data-lucide="map-pin"></i> ${UI.escapeHtml(s.country || s.address || 'N/A')}</div>
      </div>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

function openAddSupplierModal() {
  const form = document.getElementById('supplierForm');
  UI.clearFormErrors(form);
  if (form) form.reset();
  document.getElementById('supplierModalTitle').innerText = 'Add Supplier';
  document.getElementById('saveSupplierBtn').removeAttribute('data-supplier-id');
  UI.openModal('supplierModal');
}

function editSupplier(id) {
  const s = state.suppliers.find(item => Number(item.id) === Number(id));
  if (!s) return;
  const form = document.getElementById('supplierForm');
  UI.clearFormErrors(form);
  document.getElementById('supplierModalTitle').innerText = 'Edit Supplier';
  document.getElementById('supName').value = s.name || '';
  document.getElementById('supContact').value = s.contact || '';
  document.getElementById('supEmail').value = s.email || '';
  document.getElementById('supPhone').value = s.phone || '';
  document.getElementById('supCountry').value = s.country || '';
  document.getElementById('supCat').value = s.category || '';
  document.getElementById('supAddress').value = s.address || '';
  document.getElementById('saveSupplierBtn').setAttribute('data-supplier-id', id);
  UI.openModal('supplierModal');
}

async function saveSupplier() {
  const form = document.getElementById('supplierForm');
  UI.clearFormErrors(form);
  const supplierId = document.getElementById('saveSupplierBtn').getAttribute('data-supplier-id');

  const payload = {
    name: document.getElementById('supName').value.trim(),
    contact: document.getElementById('supContact').value.trim(),
    email: document.getElementById('supEmail').value.trim(),
    phone: document.getElementById('supPhone').value.trim(),
    country: document.getElementById('supCountry').value.trim(),
    category: document.getElementById('supCat').value,
    address: document.getElementById('supAddress').value.trim()
  };

  let valid = true;
  if (!payload.name) { UI.setFieldError('supName', 'Company name is required'); valid = false; }
  if (!payload.contact) { UI.setFieldError('supContact', 'Contact person is required'); valid = false; }
  if (!payload.email) { UI.setFieldError('supEmail', 'Email is required'); valid = false; }
  if (!valid) return;

  try {
    let method = 'POST';
    if (supplierId) {
      method = 'PUT';
      payload.id = parseInt(supplierId, 10);
    }
    const res = await apiFetch(API_BASE + 'suppliers.php', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showToast(supplierId ? 'Supplier updated successfully!' : 'Supplier added successfully!');
      UI.closeModal('supplierModal');
      document.getElementById('saveSupplierBtn').removeAttribute('data-supplier-id');
      loadSuppliers();
    } else {
      showToast(data.error || 'Failed to save supplier', true);
    }
  } catch (e) {
    showToast('Error saving supplier', true);
  }
}

async function deleteSupplier(id) {
  const confirmed = await UI.ConfirmDialog({
    title: 'Delete Supplier',
    message: 'Are you sure you want to delete this supplier? Linked products will have their supplier cleared.',
    confirmLabel: 'Delete Supplier',
    variant: 'danger'
  });
  if (!confirmed) return;

  try {
    const res = await apiFetch(API_BASE + 'suppliers.php', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Supplier deleted.');
      loadSuppliers();
    } else {
      showToast(data.error || 'Failed to delete supplier', true);
    }
  } catch (e) {
    showToast('Error deleting supplier', true);
  }
}

// ================== CUSTOMERS (DERIVED FROM api/sales.php) ==================
async function loadCustomers() {
  const tbody = document.querySelector('#customersTable tbody');
  if (tbody) tbody.innerHTML = UI.SkeletonRows(6, 4);
  try {
    await fetchSalesData();
    renderCustomersTable();
  } catch (e) {
    showToast('Failed to load customers', true);
  }
}

function renderCustomersTable() {
  const search = (document.getElementById('custSearch')?.value || '').trim().toLowerCase();
  const map = new Map();

  state.sales.forEach(s => {
    const name = (s.customer || 'Walk-in Customer').trim();
    const key = name.toLowerCase();
    const prev = map.get(key) || { name, orders: 0, units: 0, spent: 0, lastDate: '' };
    prev.orders += 1;
    prev.units += Number(s.qty) || 0;
    prev.spent += Number(s.amount) || 0;
    if (!prev.lastDate || (s.sale_date || '') > prev.lastDate) prev.lastDate = s.sale_date || '';
    map.set(key, prev);
  });

  const allCustomers = Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  const filtered = allCustomers.filter(c => !search || c.name.toLowerCase().includes(search));

  document.getElementById('c-total-customers').innerText = allCustomers.length;
  document.getElementById('c-repeat-customers').innerText = allCustomers.filter(c => c.orders > 1).length;
  document.getElementById('c-top-spend').innerText = allCustomers.length ? formatCurrency(allCustomers[0].spent) : '₹0.00';

  UI.renderTable({
    tableSelector: '#customersTable',
    mobileSelector: '#customersMobileList',
    columns: [
      { label: 'Customer', render: c => `<strong>${UI.escapeHtml(c.name)}</strong>` },
      { label: 'Orders', render: c => c.orders },
      { label: 'Units Bought', render: c => c.units },
      { label: 'Total Spent', render: c => `<strong>${formatCurrency(c.spent)}</strong>` },
      { label: 'Last Purchase', render: c => UI.escapeHtml(c.lastDate || '—') },
      {
        label: 'Actions',
        render: c => `<button type="button" class="btn-outline ui-btn-sm" onclick="openSaleModal('${UI.escapeHtml(c.name).replace(/'/g, "\\'")}')">New Sale</button>`
      }
    ],
    rows: filtered,
    emptyOptions: {
      icon: 'users',
      title: 'No customers yet',
      message: 'Customers appear automatically as you record sales orders.',
      actionHtml: UI.Button({ label: 'Record Sale', variant: 'primary', size: 'sm', icon: 'plus', attrs: 'onclick="openSaleModal()"' })
    },
    mobileCardRenderer: c => `
      <div class="mobile-item-card">
        <div class="mobile-card-top">
          <strong>${UI.escapeHtml(c.name)}</strong>
          <strong>${formatCurrency(c.spent)}</strong>
        </div>
        <div class="mobile-card-meta">
          <div>Orders<strong>${c.orders} (${c.units} units)</strong></div>
          <div>Last Purchase<strong>${UI.escapeHtml(c.lastDate || '—')}</strong></div>
        </div>
        <div class="mobile-card-actions">
          <button type="button" class="btn-outline ui-btn-sm" onclick="openSaleModal('${UI.escapeHtml(c.name).replace(/'/g, "\\'")}')">New Sale</button>
        </div>
      </div>
    `
  });
}

// ================== REPORTS ==================
async function loadReports() {
  try {
    await Promise.all([fetchProductsData(), fetchSalesData()]);
    renderReportsView();
  } catch (e) {
    showToast('Failed to load reports data: ' + e.message, true);
  }
}

function applyReportPreset() {
  const preset = document.getElementById('reportPreset').value;
  const fromEl = document.getElementById('reportDateFrom');
  const toEl = document.getElementById('reportDateTo');
  if (preset === 'all') {
    fromEl.value = '';
    toEl.value = '';
  } else {
    const days = parseInt(preset, 10);
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - days);
    fromEl.value = from.toISOString().slice(0, 10);
    toEl.value = to.toISOString().slice(0, 10);
  }
  renderReportsView();
}

function getFilteredReportSales() {
  const from = document.getElementById('reportDateFrom')?.value || '';
  const to = document.getElementById('reportDateTo')?.value || '';
  return state.sales.filter(s => {
    const d = (s.sale_date || '').slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });
}

function renderReportsView() {
  const filteredSales = getFilteredReportSales();
  const palette = getChartPalette();

  // 1. Revenue Trend by Date
  if (typeof Chart !== 'undefined') {
    const revByDate = new Map();
    filteredSales.forEach(s => {
      const d = (s.sale_date || '').slice(0, 10);
      if (d) revByDate.set(d, (revByDate.get(d) || 0) + (Number(s.amount) || 0));
    });
    const sortedDates = Array.from(revByDate.keys()).sort();
    const revCanvas = document.getElementById('revTrendChart');
    if (revCanvas) {
      if (state.charts.revTrend) state.charts.revTrend.destroy();
      state.charts.revTrend = new Chart(revCanvas, {
        type: 'line',
        data: {
          labels: sortedDates.length ? sortedDates : ['No Data'],
          datasets: [{
            label: 'Revenue (₹)',
            data: sortedDates.length ? sortedDates.map(d => revByDate.get(d)) : [0],
            borderColor: palette.primary,
            backgroundColor: 'rgba(15, 118, 110, 0.12)',
            fill: true,
            tension: 0.3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: palette.textMuted } },
            y: { grid: { color: palette.border }, ticks: { color: palette.textMuted } }
          }
        }
      });
    }

    // 2. Category Breakdown
    const catStock = new Map();
    const catValue = new Map();
    state.products.forEach(p => {
      const c = p.category || 'Other';
      catStock.set(c, (catStock.get(c) || 0) + (Number(p.stock) || 0));
      catValue.set(c, (catValue.get(c) || 0) + (Number(p.stock) || 0) * (Number(p.price) || 0));
    });
    const catLabels = Array.from(catStock.keys());
    const catCanvas = document.getElementById('catBreakChart');
    if (catCanvas) {
      if (state.charts.catBreak) state.charts.catBreak.destroy();
      state.charts.catBreak = new Chart(catCanvas, {
        type: 'doughnut',
        data: {
          labels: catLabels.length ? catLabels : ['No Data'],
          datasets: [{
            data: catLabels.length ? catLabels.map(c => catStock.get(c)) : [1],
            backgroundColor: ['#0f766e', '#1d4ed8', '#d97706', '#16a34a', '#0284c7', '#64748b'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: { legend: { position: 'bottom', labels: { color: palette.textMuted, boxWidth: 12 } } }
        }
      });
    }

    // 3. Top 5 Selling Products
    const prodRev = new Map();
    filteredSales.forEach(s => {
      const name = s.product_name || 'Product';
      prodRev.set(name, (prodRev.get(name) || 0) + (Number(s.amount) || 0));
    });
    const top5 = Array.from(prodRev.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topCanvas = document.getElementById('topProductsChart');
    if (topCanvas) {
      if (state.charts.topProducts) state.charts.topProducts.destroy();
      state.charts.topProducts = new Chart(topCanvas, {
        type: 'bar',
        data: {
          labels: top5.length ? top5.map(t => t[0]) : ['No Data'],
          datasets: [{
            label: 'Revenue (₹)',
            data: top5.length ? top5.map(t => t[1]) : [0],
            backgroundColor: palette.primary,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: palette.textMuted } },
            y: { grid: { color: palette.border }, ticks: { color: palette.textMuted } }
          }
        }
      });
    }

    // 4. Inventory Valuation List
    let totalVal = 0;
    const valListEl = document.getElementById('invValuationList');
    const valEntries = Array.from(catValue.entries()).sort((a, b) => b[1] - a[1]);
    valEntries.forEach(([, v]) => { totalVal += v; });
    document.getElementById('totalInvValue').innerText = formatCurrency(totalVal);
    if (valListEl) {
      valListEl.innerHTML = valEntries.length
        ? valEntries.map(([c, v]) => `
            <div class="alert-item normal">
              <div class="alert-item-info">
                <strong>${UI.escapeHtml(c)}</strong>
                <span>${catStock.get(c) || 0} units on hand</span>
              </div>
              <strong>${formatCurrency(v)}</strong>
            </div>
          `).join('')
        : `<div class="text-muted">No inventory items yet.</div>`;
    }
  }

  // Summary Table
  const tbody = document.querySelector('#reportsSummaryTable tbody');
  if (tbody) {
    if (!filteredSales.length) {
      tbody.innerHTML = `<tr><td colspan="6">${UI.EmptyState({ icon: 'bar-chart-2', title: 'No sales in this date range', message: 'Adjust the date range filters to inspect matching transactions.' })}</td></tr>`;
    } else {
      tbody.innerHTML = filteredSales.map(s => `
        <tr>
          <td class="font-mono">#ORD-${String(s.id).padStart(4, '0')}</td>
          <td>${UI.escapeHtml(s.sale_date)}</td>
          <td>${UI.escapeHtml(s.customer)}</td>
          <td>${UI.escapeHtml(s.product_name)}</td>
          <td>${s.qty}</td>
          <td><strong>${formatCurrency(s.amount)}</strong></td>
        </tr>
      `).join('');
    }
  }
  if (window.lucide) lucide.createIcons();
}

function exportReportExcel() {
  const rows = getFilteredReportSales();
  if (!rows.length) {
    showToast('No report rows to export', true);
    return;
  }
  const tableHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="UTF-8" /></head>
    <body>
      <table border="1">
        <thead>
          <tr><th>Order ID</th><th>Date</th><th>Customer</th><th>Product</th><th>SKU</th><th>Quantity</th><th>Amount</th></tr>
        </thead>
        <tbody>
          ${rows.map(s => `
            <tr>
              <td>#ORD-${String(s.id).padStart(4, '0')}</td>
              <td>${UI.escapeHtml(s.sale_date)}</td>
              <td>${UI.escapeHtml(s.customer)}</td>
              <td>${UI.escapeHtml(s.product_name)}</td>
              <td>${UI.escapeHtml(s.sku)}</td>
              <td>${s.qty}</td>
              <td>${Number(s.amount).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body></html>
  `;
  downloadFile(tableHtml, `inventrack-sales-report-${new Date().toISOString().slice(0, 10)}.xls`, 'application/vnd.ms-excel');
  showToast('Sales report exported for Excel');
}
