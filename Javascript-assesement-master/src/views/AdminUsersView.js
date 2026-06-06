import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'

export class AdminUsersView extends BaseView {
  async mount() {
    try {
      this.users = await this.services.userService.getAll()
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView() {
    const rows = this.users
      .map(
        (u) => `
        <tr>
          <td><span class="badge badge-neutral">#${u.id}</span></td>
          <td><strong>${this.escapeHtml(u.username)}</strong></td>
          <td>${this.escapeHtml(u.name)}</td>
          <td>${this.escapeHtml(u.email || '—')}</td>
          <td><span class="badge ${u.isAdmin() ? 'badge-accent' : 'badge-neutral'}">${u.isAdmin() ? '👑 Admin' : '👤 User'}</span></td>
        </tr>
      `
      )
      .join('')

    this.render(`
      ${this.pageHeader('Usuarios Registrados', 'Listado de todos los usuarios del sistema.')}
      ${this.tableCard(
        `${this.users.length} usuario${this.users.length !== 1 ? 's' : ''}`,
        'Información de cuentas registradas en la plataforma.',
        `<table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`
      )}
    `)
  }

  bindEvents() {}
}
