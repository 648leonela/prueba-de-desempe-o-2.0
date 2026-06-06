import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'
import { ASSETS } from '../config/assets.js'

export class ShowtimesView extends BaseView {
  async mount() {
    try {
      this.showtimes = await this.services.showtimeService.getActive()
      this.searchFilter = ''
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  getFilteredShowtimes(filter = this.searchFilter ?? '') {
    return this.showtimes.filter((s) => {
      if (!filter) return true
      const term = filter.toLowerCase()
      return (
        s.movie.toLowerCase().includes(term) ||
        s.room.toLowerCase().includes(term) ||
        s.date.includes(term)
      )
    })
  }

  buildShowtimeCards(showtimes) {
    if (!showtimes.length) {
      return this.emptyState('🎬', 'Sin funciones', 'No hay funciones disponibles en este momento.')
    }

    return showtimes
      .map(
        (s) => `
          <article class="showtime-card card" data-id="${s.id}">
            <div class="showtime-card-accent"></div>
            <div class="showtime-card-inner">
              <div class="showtime-card-header">
                <h3>${this.escapeHtml(s.movie)}</h3>
                ${this.statusBadge(s.status)}
              </div>
              <div class="showtime-meta">
                <div class="showtime-meta-item">
                  <span class="meta-icon">🏛️</span>
                  <span><strong>Sala:</strong> ${this.escapeHtml(s.room)}</span>
                </div>
                <div class="showtime-meta-item">
                  <span class="meta-icon">📅</span>
                  <span><strong>Fecha:</strong> ${this.formatDate(s.date)}</span>
                </div>
                <div class="showtime-meta-item">
                  <span class="meta-icon">🕐</span>
                  <span><strong>Hora:</strong> ${s.time}</span>
                </div>
                <div class="showtime-meta-item">
                  <span class="meta-icon">💺</span>
                  <span><strong>Cupos:</strong> ${s.availableSeats} / ${s.totalCapacity}</span>
                </div>
              </div>
              <div class="progress-label">
                <span>Ocupación</span>
                <span>${s.getOccupancyRate()}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${s.getOccupancyRate()}%"></div>
              </div>
              <div class="showtime-card-footer">
                ${
                  s.canAcceptReservations()
                    ? `<button class="btn btn-primary btn-reserve" data-id="${s.id}">🎫 Reservar entradas</button>`
                    : `<span class="unavailable-tag">${s.hasStarted() ? '⏱ Función ya iniciada' : '🚫 No disponible'}</span>`
                }
              </div>
            </div>
          </article>
        `
      )
      .join('')
  }

  applySearchFilter(filter) {
    this.searchFilter = filter
    const filtered = this.getFilteredShowtimes(filter)
    const grid = this.container.querySelector('#showtime-grid')
    const count = this.container.querySelector('#showtime-count')

    if (grid) {
      grid.innerHTML = this.buildShowtimeCards(filtered)
      this.bindReserveButtons()
    }

    if (count) {
      count.textContent = `${filtered.length} función${filtered.length !== 1 ? 'es' : ''}`
    }
  }

  renderView() {
    const filtered = this.getFilteredShowtimes()

    this.render(`
      <div class="page-hero page-hero-popcorn">
        <img src="${ASSETS.popcorn}" alt="Palomitas y sala de cine" class="page-hero-img" />
        <div class="page-hero-content">
          <h2>Cartelera</h2>
          <p>Consulta las funciones disponibles y reserva tus entradas.</p>
        </div>
      </div>
      <div class="toolbar">
        ${this.searchField({
          id: 'search-showtimes',
          placeholder: 'Buscar por película, sala o fecha...',
          value: this.searchFilter,
        })}
        <span id="showtime-count" class="text-muted">${filtered.length} función${filtered.length !== 1 ? 'es' : ''}</span>
      </div>
      <div id="showtime-grid" class="showtime-grid">${this.buildShowtimeCards(filtered)}</div>

      <div id="reserve-modal" class="modal hidden">
        <div class="modal-content card">
          <h3>Reservar entradas</h3>
          <p id="modal-movie" class="modal-subtitle"></p>
          <form id="reserve-form" class="form">
            <input type="hidden" id="reserve-showtime-id" />
            ${this.inputField({
              id: 'tickets',
              label: 'Cantidad de entradas',
              type: 'number',
              value: '1',
              min: 1,
              required: true,
              hint: '',
            })}
            <small id="available-info" class="field-hint"></small>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" id="close-modal">Cancelar</button>
              <button type="submit" class="btn btn-primary">Confirmar reserva</button>
            </div>
          </form>
        </div>
      </div>
    `)
  }

  bindReserveButtons() {
    this.container.querySelectorAll('.btn-reserve').forEach((btn) => {
      btn.addEventListener('click', () => this.openModal(Number(btn.dataset.id)))
    })
  }

  bindEvents() {
    this.container.querySelector('#search-showtimes')?.addEventListener('input', (e) => {
      this.applySearchFilter(e.target.value)
    })

    this.bindReserveButtons()

    this.container.querySelector('#close-modal')?.addEventListener('click', () => {
      this.container.querySelector('#reserve-modal')?.classList.add('hidden')
    })

    this.container.querySelector('#reserve-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()
      await this.handleReserve()
    })
  }

  openModal(showtimeId) {
    const showtime = this.showtimes.find((s) => s.id === showtimeId)
    if (!showtime) return

    const modal = this.container.querySelector('#reserve-modal')
    this.container.querySelector('#modal-movie').textContent = `${showtime.movie} — ${showtime.date} ${showtime.time}`
    this.container.querySelector('#reserve-showtime-id').value = showtimeId
    this.container.querySelector('#tickets').max = showtime.availableSeats
    this.container.querySelector('#available-info').textContent =
      `${showtime.availableSeats} cupos disponibles`
    modal.classList.remove('hidden')
  }

  async handleReserve() {
    const showtimeId = Number(this.container.querySelector('#reserve-showtime-id').value)
    const tickets = Number(this.container.querySelector('#tickets').value)
    const user = this.services.sessionManager.getUser()
    const showtime = this.showtimes.find((s) => s.id === showtimeId)

    try {
      await this.services.reservationService.create({ user, showtime, tickets })
      const updatedShowtime = await this.services.showtimeService.getById(showtimeId)
      this.upsertItem(this.showtimes, updatedShowtime)
      this.applySearchFilter(this.searchFilter)
      this.container.querySelector('#reserve-modal')?.classList.add('hidden')
      Toast.success('Reserva creada exitosamente')
    } catch (error) {
      Toast.error(error.message)
    }
  }
}
