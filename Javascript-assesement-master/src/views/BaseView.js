/**
 * Base class for all views. Encapsulates DOM rendering lifecycle.
 */
import { ConfirmModal } from '../core/ConfirmModal.js'

export class BaseView {
  constructor(container, services = {}) {
    this.container = container
    this.services = services
  }

  render(html) {
    this.container.innerHTML = html
    this.bindEvents()
  }

  bindEvents() {
    // Override in subclasses
  }

  escapeHtml(text) {
    const div = document.createElement('div')
    div.textContent = text ?? ''
    return div.innerHTML
  }

  formatDate(dateStr) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  formatDateTime(dateStr) {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  statusBadge(status) {
    const classes = {
      active: 'badge-success',
      inactive: 'badge-neutral',
      cancelled: 'badge-danger',
      pending: 'badge-warning',
      confirmed: 'badge-success',
    }
    const labels = {
      active: 'Activa',
      inactive: 'Inactiva',
      cancelled: 'Cancelada',
      pending: 'Pendiente',
      confirmed: 'Confirmada',
    }
    return `<span class="badge ${classes[status] || 'badge-neutral'}">${labels[status] || status}</span>`
  }

  upsertItem(list, item) {
    const index = list.findIndex((entry) => entry.id === item.id)
    if (index >= 0) list[index] = item
    else list.push(item)
    return list
  }

  removeItemById(list, id) {
    return list.filter((entry) => entry.id !== id)
  }

  pageHeader(title, subtitle = '', actionHtml = '') {
    return `
      <header class="page-header${actionHtml ? ' flex-between' : ''}">
        <div class="page-header-text">
          <h2>${title}</h2>
          ${subtitle ? `<p>${subtitle}</p>` : ''}
        </div>
        ${actionHtml ? `<div class="page-header-action">${actionHtml}</div>` : ''}
      </header>
    `
  }

  inputField({ id, name, label, type = 'text', placeholder = '', value = '', required = false, min, max, extraClass = '', hint = '' }) {
    const attrs = [
      `type="${type}"`,
      `id="${id}"`,
      name ? `name="${name}"` : '',
      `class="input ${extraClass}"`,
      placeholder ? `placeholder="${this.escapeHtml(placeholder)}"` : '',
      value !== '' ? `value="${this.escapeHtml(String(value))}"` : '',
      required ? 'required' : '',
      min !== undefined ? `min="${min}"` : '',
      max !== undefined ? `max="${max}"` : '',
    ].filter(Boolean).join(' ')

    return `
      <div class="form-group">
        ${label ? `<label for="${id}">${label}</label>` : ''}
        <div class="input-wrapper">
          <input ${attrs} />
        </div>
        ${hint ? `<small class="field-hint">${hint}</small>` : ''}
      </div>
    `
  }

  passwordField({ id, name, label, placeholder = '', required = false, extraClass = '' }) {
    const attrs = [
      `type="password"`,
      `id="${id}"`,
      name ? `name="${name}"` : '',
      `class="input input-password ${extraClass}"`,
      placeholder ? `placeholder="${this.escapeHtml(placeholder)}"` : '',
      required ? 'required' : '',
      `autocomplete="current-password"`,
    ].filter(Boolean).join(' ')

    return `
      <div class="form-group">
        ${label ? `<label for="${id}">${label}</label>` : ''}
        <div class="input-wrapper input-wrapper-password">
          <input ${attrs} />
          <button
            type="button"
            class="password-toggle"
            id="${id}-toggle"
            aria-label="Mostrar contraseña"
            title="Mostrar contraseña"
          >
            <svg class="icon-eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <svg class="icon-eye-closed hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
              <line x1="2" x2="22" y1="2" y2="22"/>
            </svg>
          </button>
        </div>
      </div>
    `
  }

  bindPasswordToggle(inputId, toggleId = `${inputId}-toggle`) {
    const input = this.container.querySelector(`#${inputId}`)
    const toggle = this.container.querySelector(`#${toggleId}`)
    if (!input || !toggle) return

    toggle.addEventListener('click', () => {
      const willReveal = input.type === 'password'
      input.type = willReveal ? 'text' : 'password'

      const openIcon = toggle.querySelector('.icon-eye-open')
      const closedIcon = toggle.querySelector('.icon-eye-closed')
      openIcon?.classList.toggle('hidden', willReveal)
      closedIcon?.classList.toggle('hidden', !willReveal)

      toggle.setAttribute('aria-label', willReveal ? 'Ocultar contraseña' : 'Mostrar contraseña')
      toggle.title = willReveal ? 'Ocultar contraseña' : 'Mostrar contraseña'
      input.focus()
    })
  }

  searchField({ id, placeholder, value = '' }) {
    return `
      <div class="search-box">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" id="${id}" class="input search-input" placeholder="${this.escapeHtml(placeholder)}" value="${this.escapeHtml(value)}" />
      </div>
    `
  }

  emptyState(icon, title, message) {
    return `
      <div class="empty-state">
        <span class="empty-state-icon">${icon}</span>
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `
  }

  tableCard(title, subtitle, tableHtml) {
    return `
      <div class="card table-card">
        <div class="card-header">
          <h3>${title}</h3>
          ${subtitle ? `<p>${subtitle}</p>` : ''}
        </div>
        <div class="table-wrapper">${tableHtml}</div>
      </div>
    `
  }

  confirmDelete(message, title = 'Confirmar eliminación') {
    return ConfirmModal.show({
      title,
      message,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
    })
  }

  confirmUpdate(message, title = 'Confirmar actualización') {
    return ConfirmModal.show({
      title,
      message,
      confirmText: 'Guardar cambios',
      cancelText: 'Cancelar',
      variant: 'primary',
      icon: '💾',
    })
  }

  confirmAction(message, title = 'Confirmar acción', confirmText = 'Confirmar') {
    return ConfirmModal.show({
      title,
      message,
      confirmText,
      cancelText: 'Cancelar',
      variant: 'warning',
    })
  }

  confirmCancel(message, title = 'Cancelar reserva') {
    return ConfirmModal.show({
      title,
      message,
      confirmText: 'Sí, cancelar',
      cancelText: 'No, volver',
      variant: 'danger',
      icon: '🚫',
    })
  }
}
