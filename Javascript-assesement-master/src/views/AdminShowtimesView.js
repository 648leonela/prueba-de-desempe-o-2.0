import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'
import { SHOWTIME_STATUS } from '../config/constants.js'

export class AdminShowtimesView extends BaseView {
  async mount() {
    try {
      const [showtimes, rooms] = await Promise.all([
        this.services.showtimeService.getAll(),
        this.services.roomService.getAll(),
      ])
      this.showtimes = showtimes
      this.rooms = rooms.filter((r) => r.isActive())
      this.dateFilter = this.dateFilter ?? ''
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView(dateFilter = this.dateFilter ?? '') {
    this.dateFilter = dateFilter
    const filtered = this.showtimes.filter((s) => !dateFilter || s.date === dateFilter)

    const rows = filtered
      .map(
        (s) => `
        <tr data-id="${s.id}">
          <td>${this.escapeHtml(s.movie)}</td>
          <td>${this.escapeHtml(s.room)}</td>
          <td>${this.formatDate(s.date)}</td>
          <td>${s.time}</td>
          <td>${s.availableSeats} / ${s.totalCapacity}</td>
          <td>${this.statusBadge(s.status)}</td>
          <td class="actions-cell">
            <button class="btn btn-sm btn-outline btn-edit-showtime" data-id="${s.id}">Editar</button>
            <button class="btn btn-sm btn-danger btn-delete-showtime" data-id="${s.id}">Eliminar</button>
          </td>
        </tr>
      `
      )
      .join('')

    const roomOptions = this.rooms
      .map(
        (r) =>
          `<option value="${r.id}" data-name="${this.escapeHtml(r.name)}" data-capacity="${r.capacity}">${this.escapeHtml(r.name)} (${r.type}, ${r.capacity})</option>`
      )
      .join('')

    this.render(`
      ${this.pageHeader(
        'Gestión de Funciones',
        'Administra la cartelera del cine.',
        '<button class="btn btn-primary" id="btn-new-showtime">+ Nueva función</button>'
      )}
      <div class="toolbar">
        <span class="toolbar-label">Filtrar por fecha</span>
        <input type="date" id="date-filter" class="input" value="${dateFilter}" />
        <button class="btn btn-outline btn-sm" id="clear-date-filter">Limpiar filtro</button>
        <span class="text-muted">${filtered.length} función${filtered.length !== 1 ? 'es' : ''}</span>
      </div>
      <div class="card table-card">
        <div class="table-wrapper">
          <table class="table">
          <thead>
            <tr>
              <th>Película</th>
              <th>Sala</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Cupos</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        </div>
      </div>
      <div id="showtime-modal" class="modal hidden">
        <div class="modal-content card">
          <h3 id="showtime-modal-title">Nueva función</h3>
          <p class="modal-subtitle">Completa los datos de la función cinematográfica.</p>
          <form id="showtime-form" class="form">
            <input type="hidden" id="showtime-id" />
            ${this.inputField({ id: 'movie', label: 'Película', placeholder: 'Nombre de la película', required: true })}
            <div class="form-group">
              <label for="room-select">Sala</label>
              <div class="input-wrapper">
                <select id="room-select" required class="input">${roomOptions}</select>
              </div>
            </div>
            <div class="form-row">
              ${this.inputField({ id: 'date', label: 'Fecha', type: 'date', required: true })}
              ${this.inputField({ id: 'time', label: 'Hora', type: 'time', required: true })}
            </div>
            <div class="form-group">
              <label for="status">Estado</label>
              <div class="input-wrapper">
                <select id="status" class="input">
                  <option value="${SHOWTIME_STATUS.ACTIVE}">Activa</option>
                  <option value="${SHOWTIME_STATUS.CANCELLED}">Cancelada</option>
                </select>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" id="close-showtime-modal">Cancelar</button>
              <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    `)
  }

  bindEvents() {
    this.container.querySelector('#btn-new-showtime')?.addEventListener('click', () => {
      this.openModal()
    })

    this.container.querySelector('#close-showtime-modal')?.addEventListener('click', () => {
      this.container.querySelector('#showtime-modal')?.classList.add('hidden')
    })

    this.container.querySelector('#date-filter')?.addEventListener('change', (e) => {
      this.renderView(e.target.value)
    })

    this.container.querySelector('#clear-date-filter')?.addEventListener('click', () => {
      this.renderView('')
    })

    this.container.querySelectorAll('.btn-edit-showtime').forEach((btn) => {
      btn.addEventListener('click', () => {
        const showtime = this.showtimes.find((s) => s.id === Number(btn.dataset.id))
        if (showtime) this.openModal(showtime)
      })
    })

    this.container.querySelectorAll('.btn-delete-showtime').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const confirmed = await this.confirmDelete(
          'Esta acción no se puede deshacer. ¿Deseas eliminar esta función?',
          'Eliminar función'
        )
        if (!confirmed) return
        try {
          const id = Number(btn.dataset.id)
          await this.services.showtimeService.remove(id)
          this.showtimes = this.removeItemById(this.showtimes, id)
          this.renderView()
          Toast.success('Función eliminada')
        } catch (error) {
          Toast.error(error.message)
        }
      })
    })

    this.container.querySelector('#showtime-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()
      await this.handleSubmit()
    })
  }

  openModal(showtime = null) {
    const modal = this.container.querySelector('#showtime-modal')
    const roomSelect = this.container.querySelector('#room-select')

    this.container.querySelector('#showtime-modal-title').textContent = showtime
      ? 'Editar función'
      : 'Nueva función'
    this.container.querySelector('#showtime-id').value = showtime?.id ?? ''
    this.container.querySelector('#movie').value = showtime?.movie ?? ''
    this.container.querySelector('#date').value = showtime?.date ?? ''
    this.container.querySelector('#time').value = showtime?.time ?? ''
    this.container.querySelector('#status').value = showtime?.status ?? SHOWTIME_STATUS.ACTIVE

    if (showtime?.roomId) {
      roomSelect.value = showtime.roomId
    }

    modal.classList.remove('hidden')
  }

  async handleSubmit() {
    const id = this.container.querySelector('#showtime-id').value

    if (id) {
      const confirmed = await this.confirmUpdate(
        'Se guardarán los cambios realizados en esta función.',
        'Actualizar función'
      )
      if (!confirmed) return
    }

    const roomSelect = this.container.querySelector('#room-select')
    const selectedOption = roomSelect.selectedOptions[0]
    const roomId = Number(roomSelect.value)
    const roomName = selectedOption.dataset.name
    const capacity = Number(selectedOption.dataset.capacity)

    const payload = {
      movie: this.container.querySelector('#movie').value.trim(),
      roomId,
      room: roomName,
      date: this.container.querySelector('#date').value,
      time: this.container.querySelector('#time').value,
      status: this.container.querySelector('#status').value,
    }

    try {
      let saved

      if (id) {
        const existing = this.showtimes.find((s) => s.id === Number(id))
        const occupied = existing.totalCapacity - existing.availableSeats
        saved = await this.services.showtimeService.update(Number(id), {
          ...payload,
          totalCapacity: capacity,
          availableSeats: Math.max(0, capacity - occupied),
        })
      } else {
        saved = await this.services.showtimeService.create({
          ...payload,
          totalCapacity: capacity,
        })
      }

      this.upsertItem(this.showtimes, saved)
      this.renderView()
      Toast.success(id ? 'Función actualizada' : 'Función creada')
    } catch (error) {
      Toast.error(error.message)
    }
  }
}
