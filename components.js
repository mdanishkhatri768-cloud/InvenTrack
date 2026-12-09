/**
 * components.js - Reusable UI Component Library for InvenTrack
 * Provides Button, Card, Table, Badge, Modal, Input, Pagination,
 * EmptyState, Skeleton, ConfirmDialog, and Toast helpers.
 */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Reusable Button markup builder.
   */
  function Button({
    label = '',
    variant = 'outline',
    size = 'md',
    icon = '',
    id = '',
    type = 'button',
    className = '',
    attrs = ''
  } = {}) {
    const variantClass = {
      primary: 'btn-primary ui-btn-primary',
      outline: 'btn-outline ui-btn-outline',
      danger: 'btn-danger ui-btn-danger',
      ghost: 'btn-ghost ui-btn-ghost'
    }[variant] || 'btn-outline ui-btn-outline';

    const sizeClass = size === 'sm' ? 'ui-btn-sm' : '';
    const iconHtml = icon ? `<i data-lucide="${escapeHtml(icon)}"></i>` : '';
    const idAttr = id ? `id="${escapeHtml(id)}"` : '';

    return `<button type="${escapeHtml(type)}" ${idAttr} class="ui-btn ${variantClass} ${sizeClass} ${escapeHtml(className)}" ${attrs}>${iconHtml}<span>${escapeHtml(label)}</span></button>`;
  }

  /**
   * Reusable Badge markup builder.
   */
  function Badge({ text = '', variant = 'neutral' } = {}) {
    const map = {
      success: 'status-pill success ui-badge-success',
      warning: 'status-pill warning ui-badge-warning',
      danger: 'status-pill danger ui-badge-danger',
      info: 'status-pill info ui-badge-info',
      neutral: 'ui-badge ui-badge-neutral'
    };
    const cls = map[variant] || map.neutral;
    return `<span class="${cls}">${escapeHtml(text)}</span>`;
  }

  /**
   * Reusable Card markup builder.
   */
  function Card({ title = '', subtitle = '', headerAction = '', body = '', className = '' } = {}) {
    return `
      <div class="ui-card ${escapeHtml(className)}">
        ${title || headerAction ? `
          <div class="card-header">
            <div>
              ${title ? `<h3>${escapeHtml(title)}</h3>` : ''}
              ${subtitle ? `<div class="card-subtitle">${escapeHtml(subtitle)}</div>` : ''}
            </div>
            ${headerAction}
          </div>
        ` : ''}
        <div class="card-body">${body}</div>
      </div>
    `;
  }

  /**
   * Reusable Input markup builder (with label, validation container, hint).
   */
  function Input({
    id,
    label,
    type = 'text',
    value = '',
    placeholder = '',
    required = false,
    hint = '',
    error = ''
  } = {}) {
    return `
      <div class="form-group">
        <label for="${escapeHtml(id)}">${escapeHtml(label)}${required ? '<span class="req">*</span>' : ''}</label>
        <input
          type="${escapeHtml(type)}"
          id="${escapeHtml(id)}"
          class="ui-input"
          value="${escapeHtml(value)}"
          placeholder="${escapeHtml(placeholder)}"
          ${required ? 'required' : ''}
          ${error ? 'aria-invalid="true"' : ''}
        />
        ${hint ? `<span class="field-hint">${escapeHtml(hint)}</span>` : ''}
        <span class="field-error ${error ? 'visible' : ''}" id="${escapeHtml(id)}-error">${escapeHtml(error)}</span>
      </div>
    `;
  }

  /**
   * Reusable Empty State markup builder.
   */
  function EmptyState({
    icon = 'inbox',
    title = 'No records found',
    message = 'Try adjusting your filters or create a new entry.',
    actionHtml = ''
  } = {}) {
    return `
      <div class="ui-empty">
        <div class="ui-empty-icon"><i data-lucide="${escapeHtml(icon)}"></i></div>
        <h4>${escapeHtml(title)}</h4>
        <p>${escapeHtml(message)}</p>
        ${actionHtml ? `<div style="margin-top:6px;">${actionHtml}</div>` : ''}
      </div>
    `;
  }

  /**
   * Reusable Loading Skeleton markup builder for tables or card grids.
   */
  function SkeletonRows(cols = 6, rows = 5) {
    let html = '';
    for (let r = 0; r < rows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        const w = c === 0 ? '55%' : c === cols - 1 ? '45%' : '80%';
        html += `<td><div class="skeleton-line" style="width:${w};"></div></td>`;
      }
      html += '</tr>';
    }
    return html;
  }

  function SkeletonCards(count = 4) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="ui-card" style="padding:20px; display:flex; flex-direction:column; gap:12px;">
          <div class="skeleton-line lg"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line sm"></div>
        </div>
      `;
    }
    return html;
  }

  /**
   * Reusable Pagination renderer.
   */
  function renderPagination(containerEl, { total, page, pageSize, onPageChange }) {
    if (!containerEl) return;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const end = Math.min(total, safePage * pageSize);

    if (total === 0) {
      containerEl.innerHTML = '';
      containerEl.style.display = 'none';
      return;
    }

    containerEl.style.display = 'flex';

    const pageNumbers = [];
    const maxVisible = 5;
    let startPage = Math.max(1, safePage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }
    for (let p = startPage; p <= endPage; p++) {
      pageNumbers.push(p);
    }

    containerEl.innerHTML = `
      <div>Showing <strong>${start}–${end}</strong> of <strong>${total}</strong></div>
      <div class="pagination-controls">
        <button type="button" class="page-btn" data-page="${safePage - 1}" ${safePage <= 1 ? 'disabled' : ''}>Prev</button>
        ${pageNumbers.map(p => `<button type="button" class="page-btn ${p === safePage ? 'active' : ''}" data-page="${p}">${p}</button>`).join('')}
        <button type="button" class="page-btn" data-page="${safePage + 1}" ${safePage >= totalPages ? 'disabled' : ''}>Next</button>
      </div>
    `;

    containerEl.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetPage = parseInt(btn.getAttribute('data-page'), 10);
        if (!Number.isNaN(targetPage) && targetPage !== safePage && typeof onPageChange === 'function') {
          onPageChange(targetPage);
        }
      });
    });
  }

  /**
   * Reusable Table + Mobile Card list controller.
   */
  function renderTable({
    tableSelector,
    mobileSelector,
    columns,
    rows,
    sortKey = '',
    sortDir = 'asc',
    onSort,
    emptyOptions,
    mobileCardRenderer
  }) {
    const table = document.querySelector(tableSelector);
    const tbody = table ? table.querySelector('tbody') : null;
    const thead = table ? table.querySelector('thead') : null;
    const mobileEl = mobileSelector ? document.querySelector(mobileSelector) : null;

    if (thead && Array.isArray(columns)) {
      thead.innerHTML = `<tr>${columns.map(col => {
        if (!col.sortKey) {
          return `<th>${escapeHtml(col.label)}</th>`;
        }
        const isSorted = sortKey === col.sortKey;
        const iconName = isSorted ? (sortDir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down';
        return `<th class="sortable ${isSorted ? 'sorted' : ''}" data-sort="${escapeHtml(col.sortKey)}">
          ${escapeHtml(col.label)}
          <span class="sort-indicator"><i data-lucide="${iconName}" style="width:13px;height:13px;"></i></span>
        </th>`;
      }).join('')}</tr>`;

      if (typeof onSort === 'function') {
        thead.querySelectorAll('th.sortable').forEach(th => {
          th.addEventListener('click', () => onSort(th.getAttribute('data-sort')));
        });
      }
    }

    if (!rows || rows.length === 0) {
      const colSpan = columns ? columns.length : 6;
      const emptyHtml = EmptyState(emptyOptions);
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="${colSpan}">${emptyHtml}</td></tr>`;
      }
      if (mobileEl) {
        mobileEl.innerHTML = emptyHtml;
      }
      if (global.lucide) global.lucide.createIcons();
      return;
    }

    if (tbody) {
      tbody.innerHTML = rows.map(row => `<tr>${columns.map(col => `<td>${col.render(row)}</td>`).join('')}</tr>`).join('');
    }

    if (mobileEl && typeof mobileCardRenderer === 'function') {
      mobileEl.innerHTML = rows.map(row => mobileCardRenderer(row)).join('');
    }

    if (global.lucide) global.lucide.createIcons();
  }

  /**
   * Reusable Modal helpers.
   */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    const firstInput = modal.querySelector('input:not([type="hidden"]), select, textarea, button:not(.close-btn)');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 40);
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }

  /**
   * Reusable Confirmation Dialog (Promise<boolean>).
   */
  function ConfirmDialog({
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger'
  } = {}) {
    return new Promise(resolve => {
      const overlay = document.getElementById('confirmModal');
      if (!overlay) {
        resolve(global.confirm(message));
        return;
      }
      const titleEl = document.getElementById('confirmModalTitle');
      const msgEl = document.getElementById('confirmModalMessage');
      const okBtn = document.getElementById('confirmOkBtn');
      const cancelBtn = document.getElementById('confirmCancelBtn');
      const closeBtn = overlay.querySelector('.close-btn');

      titleEl.textContent = title;
      msgEl.textContent = message;
      okBtn.textContent = confirmLabel;
      cancelBtn.textContent = cancelLabel;
      okBtn.className = variant === 'danger' ? 'btn-danger' : 'btn-primary';

      const cleanup = (result) => {
        closeModal('confirmModal');
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        if (closeBtn) closeBtn.removeEventListener('click', onCancel);
        resolve(result);
      };

      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      if (closeBtn) closeBtn.addEventListener('click', onCancel);

      openModal('confirmModal');
    });
  }

  /**
   * Accessible Toast notification stack.
   */
  function Toast(message, typeOrError = 'success') {
    const container = document.getElementById('toastContainer');
    const legacyToast = document.getElementById('toast');
    const type = typeOrError === true ? 'error' : (typeOrError === false ? 'success' : typeOrError);

    if (!container) {
      if (legacyToast) {
        legacyToast.textContent = message;
        legacyToast.classList.toggle('error', type === 'error');
        legacyToast.classList.add('show');
        setTimeout(() => legacyToast.classList.remove('show'), 3200);
      }
      return;
    }

    const iconMap = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    const toastEl = document.createElement('div');
    toastEl.className = `toast ${type}`;
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}" style="width:18px;height:18px;flex-shrink:0;color:var(--${type === 'error' ? 'danger' : type});"></i>
      <span style="flex:1;">${escapeHtml(message)}</span>
      <button type="button" class="action-btn" aria-label="Dismiss notification" style="width:26px;height:26px;">
        <i data-lucide="x" style="width:14px;height:14px;"></i>
      </button>
    `;

    container.appendChild(toastEl);
    if (global.lucide) global.lucide.createIcons({ attrs: {}, nameAttr: 'data-lucide' });

    requestAnimationFrame(() => toastEl.classList.add('show'));

    const removeToast = () => {
      toastEl.classList.remove('show');
      setTimeout(() => toastEl.remove(), 220);
    };

    toastEl.querySelector('button').addEventListener('click', removeToast);
    setTimeout(removeToast, 3600);
  }

  /**
   * Inline validation helpers.
   */
  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(`${inputId}-error`);
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (errEl) {
      errEl.textContent = message || '';
      errEl.classList.toggle('visible', Boolean(message));
    }
  }

  function clearFormErrors(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    formEl.querySelectorAll('.field-error').forEach(el => {
      el.textContent = '';
      el.classList.remove('visible');
    });
  }

  global.UI = {
    escapeHtml,
    Button,
    Badge,
    Card,
    Input,
    EmptyState,
    SkeletonRows,
    SkeletonCards,
    renderPagination,
    renderTable,
    openModal,
    closeModal,
    ConfirmDialog,
    Toast,
    setFieldError,
    clearFormErrors
  };
})(window);
