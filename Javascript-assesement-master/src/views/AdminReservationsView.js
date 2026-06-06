import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'
import { RESERVATION_STATUS } from '../config/constants.js'

export class AdminReservationsView extends BaseView {
  async mount() {
    try {
      this.reservations = await this.services.reservationService.getAll()
      this.statusFilter = this.statusFilter ?? ''
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView(statusFilter = this.statusFilter ?? '') {
    this.statusFilter = statusFilter
    const filtered = this.reservations.filter(
      (r) => !statusFilter || r.status === statusFilter
    )

    const rows = filtered
      .map(
        (r) => `
        <tr data-id="${r.id}">
          <td>#${r.id}</td>
          <td>${this.escapeHtml(r.userName)}</td>
          <td>${this.escapeHtml(r.movie)}</td>
          <td>${this.formatDate(r.showtimeDate)} ${r.showtimeTime}</td>
          <td>${r.tickets}</td>
          <td>${this.formatDateTime(r.reservationDate)}</td>
          <td>${this.statusBadge(r.status)}</td>
          <td class="actions-cell">
            ${
              r.isPending()
                ? `<button class="btn btn-sm btn-primary btn-confirm" data-id="${r.id}">Aprobar</button>`
                : ''
            }
            ${
              !r.isCancelled()
                ? `<button class="btn btn-sm btn-danger btn-cancel" data-id="${r.id}">Cancelar</button>`
                : ''
            }
            ${
              !r.isCancelled()
                ? `<button class="btn btn-sm btn-outline btn-edit" data-id="${r.id}" data-tickets="${r.tickets}">Editar</button>`
                : ''
            }
          </td>
        </tr>
      `
      )
      .join('')

    this.render(`
      ${this.pageHeader('Gestión de Reservas', 'Administra todas las reservas del sistema.')}
      <div class="toolbar">
        <span class="toolbar-label">Filtrar por estado</span>
        <select id="status-filter" class="input">
          <option value="">Todos</option>
          <option value="${RESERVATION_STATUS.PENDING}" ${statusFilter === RESERVATION_STATUS.PENDING ? 'selected' : ''}>Pendiente</option>
          <option value="${RESERVATION_STATUS.CONFIRMED}" ${statusFilter === RESERVATION_STATUS.CONFIRMED ? 'selected' : ''}>Confirmada</option>
          <option value="${RESERVATION_STATUS.CANCELLED}" ${statusFilter === RESERVATION_STATUS.CANCELLED ? 'selected' : ''}>Cancelada</option>
        </select>
        <span class="text-muted">${filtered.length} reserva${filtered.length !== 1 ? 's' : ''}</span>
      </div>
      <div class="card table-card">
        <div class="table-wrapper">
          <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Película</th>
              <th>Función</th>
              <th>Entradas</th>
              <th>Fecha reserva</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        </div>
      </div>
      <div id="edit-modal" class="modal hidden">
        <div class="modal-content card">
          <h3>Editar reserva</h3>
          <p class="modal-subtitle">Modifica la cantidad de entradas asignadas.</p>
          <form id="edit-form" class="form">
            <input type="hidden" id="edit-reservation-id" />
            ${this.inputField({
              id: 'edit-tickets',
              label: 'Cantidad de entradas',
              type: 'number',
              min: 1,
              required: true,
            })}
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" id="close-edit-modal">Cancelar</button>
              <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    `)
  }

  bindEvents() {
    this.container.querySelector('#status-filter')?.addEventListener('change', (e) => {
      this.renderView(e.target.value)
    })

    this.container.querySelectorAll('.btn-confirm').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const confirmed = await this.confirmAction(
          'La reserva pasará al estado confirmada.',
          'Aprobar reserva',
          'Aprobar'
        )
        if (!confirmed) return
        try {
          const id = Number(btn.dataset.id)
          const updated = await this.services.reservationService.confirm(id)
          this.upsertItem(this.reservations, updated)
          this.renderView()
          Toast.success('Reserva confirmada')
        } catch (error) {
          Toast.error(error.message)
        }
      })
    })

    this.container.querySelectorAll('.btn-cancel').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const confirmed = await this.confirmCancel(
          'Los cupos de la función serán liberados.',
          'Cancelar reserva'
        )
        if (!confirmed) return
        try {
          const id = Number(btn.dataset.id)
          const updated = await this.services.reservationService.cancel(id, null, true)
          this.upsertItem(this.reservations, updated)
          this.renderView()
          Toast.success('Reserva cancelada')
        } catch (error) {
          Toast.error(error.message)
        }
      })
    })

    this.container.querySelectorAll('.btn-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.container.querySelector('#edit-reservation-id').value = btn.dataset.id
        this.container.querySelector('#edit-tickets').value = btn.dataset.tickets
        this.container.querySelector('#edit-modal')?.classList.remove('hidden')
      })
    })

    this.container.querySelector('#close-edit-modal')?.addEventListener('click', () => {
      this.container.querySelector('#edit-modal')?.classList.add('hidden')
    })

    this.container.querySelector('#edit-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()

      const confirmed = await this.confirmUpdate(
        'Se actualizará la cantidad de entradas de esta reserva.',
        'Actualizar reserva'
      )
      if (!confirmed) return

      const id = Number(this.container.querySelector('#edit-reservation-id').value)
      const tickets = Number(this.container.querySelector('#edit-tickets').value)

      try {
        const updated = await this.services.reservationService.adminUpdate(id, { tickets })
        this.upsertItem(this.reservations, updated)
        this.renderView()
        Toast.success('Reserva actualizada')
      } catch (error) {
        Toast.error(error.message)
      }
    })
  }
}
