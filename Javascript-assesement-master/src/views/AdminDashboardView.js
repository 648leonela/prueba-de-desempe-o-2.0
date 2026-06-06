import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'
import { ASSETS } from '../config/assets.js'

export class AdminDashboardView extends BaseView {
  async mount() {
    try {
      this.stats = await this.services.statsService.getDashboardStats()
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView() {
    const { stats } = this
    const user = this.services.sessionManager.getUser()

    const topShowtimes = [...stats.showtimes]
      .sort((a, b) => {
        const occA = a.totalCapacity - a.availableSeats
        const occB = b.totalCapacity - b.availableSeats
        return occB - occA
      })
      .slice(0, 5)

    const statCards = [
      { icon: '🎬', value: stats.totalShowtimes, label: 'Funciones totales', cls: 'stat-primary' },
      { icon: '✅', value: stats.activeShowtimes, label: 'Funciones activas', cls: 'stat-success' },
      { icon: '🎫', value: stats.totalReservations, label: 'Reservas totales', cls: 'stat-info' },
      { icon: '⏳', value: stats.pendingReservations, label: 'Pendientes', cls: 'stat-warning' },
      { icon: '✔️', value: stats.confirmedReservations, label: 'Confirmadas', cls: 'stat-success' },
      { icon: '📊', value: `${stats.occupancyRate}%`, label: 'Ocupación global', cls: 'stat-highlight' },
      { icon: '🏛️', value: stats.totalRooms, label: 'Salas', cls: 'stat-info' },
      { icon: '👥', value: stats.totalUsers, label: 'Usuarios', cls: 'stat-primary' },
    ]

    this.render(`
      <div class="dashboard-banner dashboard-banner-image">
        <img src="${ASSETS.cinema}" alt="Interior de sala de cine" class="dashboard-banner-bg" />
        <div class="dashboard-banner-content">
          <div>
            <h2>Hola, ${this.escapeHtml(user?.name || 'Admin')} 👋</h2>
            <p>Resumen en tiempo real de la operación del cine.</p>
          </div>
          <div class="dashboard-banner-stat">
            <span class="value">${stats.occupancyRate}%</span>
            <span class="label">Ocupación</span>
          </div>
        </div>
      </div>

      <div class="stats-grid">
        ${statCards
          .map(
            (s) => `
          <div class="stat-card card ${s.cls}">
            <span class="stat-icon">${s.icon}</span>
            <div class="stat-content">
              <span class="stat-value">${s.value}</span>
              <span class="stat-label">${s.label}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      ${this.tableCard(
        'Top funciones por ocupación',
        'Las 5 funciones con mayor demanda de entradas',
        `<table class="table">
          <thead>
            <tr>
              <th>Película</th>
              <th>Sala</th>
              <th>Fecha</th>
              <th>Ocupación</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${topShowtimes
              .map((s) => {
                const occupied = s.totalCapacity - s.availableSeats
                const rate = s.totalCapacity
                  ? Math.round((occupied / s.totalCapacity) * 100)
                  : 0
                return `
                  <tr>
                    <td><strong>${this.escapeHtml(s.movie)}</strong></td>
                    <td>${this.escapeHtml(s.room)}</td>
                    <td>${this.formatDate(s.date)} · ${s.time}</td>
                    <td>
                      <div class="occupancy-cell">
                        <div class="progress-bar inline">
                          <div class="progress-fill" style="width: ${rate}%"></div>
                        </div>
                        <span class="occupancy-text">${rate}% · ${occupied}/${s.totalCapacity}</span>
                      </div>
                    </td>
                    <td>${this.statusBadge(s.status)}</td>
                  </tr>
                `
              })
              .join('')}
          </tbody>
        </table>`
      )}
    `)
  }

  bindEvents() {}
}
