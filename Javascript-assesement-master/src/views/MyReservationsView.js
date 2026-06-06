import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'

export class MyReservationsView extends BaseView {
  async mount() {
    const user = this.services.sessionManager.getUser()

    try {
      this.reservations = await this.services.reservationService.getByUserId(user.id)
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView() {
    const rows = this.reservations
      .map(
        (r) => `
        <tr data-id="${r.id}">
          <td><strong>${this.escapeHtml(r.movie)}</strong></td>
          <td>${this.formatDate(r.showtimeDate)} · ${r.showtimeTime}</td>
          <td><span class="badge badge-neutral">${r.tickets} 🎫</span></td>
          <td>${this.formatDateTime(r.reservationDate)}</td>
          <td>${this.statusBadge(r.status)}</td>
          <td class="actions-cell">
            ${
              r.canBeModifiedByUser(this.services.sessionManager.getUser().id)
                ? `
                  <button class="btn btn-sm btn-outline btn-edit" data-id="${r.id}" data-tickets="${r.tickets}">Editar</button>
                  <button class="btn btn-sm btn-danger btn-cancel" data-id="${r.id}">Cancelar</button>
                `
                : r.isCancelled()
                  ? '<span class="text-muted">—</span>'
                  : '<span class="text-muted">No editable</span>'
            }
          </td>
        </tr>
      `
      )
      .join('')

    this.render(`
      ${this.pageHeader('Mis Reservas', 'Gestiona tus reservas de entradas.')}
      ${
        this.reservations.length
          ? this.tableCard(
              `${this.reservations.length} reserva${this.reservations.length !== 1 ? 's' : ''}`,
              'Puedes editar o cancelar reservas activas antes de que inicie la función.',
              `<table class="table">
                <thead>
                  <tr>
                    <th>Película</th>
                    <th>Función</th>
                    <th>Entradas</th>
                    <th>Fecha reserva</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>`
            )
          : this.emptyState('🎫', 'Sin reservas', 'Aún no tienes reservas. Visita la cartelera para reservar entradas.')
      }

      <div id="edit-modal" class="modal hidden">
        <div class="modal-content card">
          <h3>Editar reserva</h3>
          <p class="modal-subtitle">Modifica la cantidad de entradas de tu reserva.</p>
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
              <button type="submit" class="btn btn-primary">Guardar cambios</button>
            </div>
          </form>
        </div>
      </div>
    `)
  }

  bindEvents() {
    this.container.querySelectorAll('.btn-cancel').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const confirmed = await this.confirmCancel(
          'Los cupos de la función serán liberados.',
          'Cancelar reserva'
        )
        if (!confirmed) return
        try {
          const id = Number(btn.dataset.id)
          const user = this.services.sessionManager.getUser()
          const updated = await this.services.reservationService.cancel(id, user, false)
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
        'Se actualizará la cantidad de entradas de tu reserva.',
        'Actualizar reserva'
      )
      if (!confirmed) return

      const id = Number(this.container.querySelector('#edit-reservation-id').value)
      const tickets = Number(this.container.querySelector('#edit-tickets').value)
      const user = this.services.sessionManager.getUser()

      try {
        const updated = await this.services.reservationService.updateReservation(
          id,
          { tickets },
          user,
          false
        )
        this.upsertItem(this.reservations, updated)
        this.renderView()
        Toast.success('Reserva actualizada')
      } catch (error) {
        Toast.error(error.message)
      }
    })
  }
}
