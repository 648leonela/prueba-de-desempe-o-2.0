import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'

export class AdminRoomsView extends BaseView {
  async mount() {
    try {
      this.rooms = await this.services.roomService.getAll()
      this.renderView()
    } catch (error) {
      Toast.error(error.message)
      this.render(`<div class="alert alert-error">${this.escapeHtml(error.message)}</div>`)
    }
  }

  renderView() {
    const rows = this.rooms
      .map(
        (r) => `
        <tr data-id="${r.id}">
          <td>${this.escapeHtml(r.name)}</td>
          <td>${r.capacity}</td>
          <td>${r.type}</td>
          <td>${this.statusBadge(r.status)}</td>
          <td class="actions-cell">
            <button class="btn btn-sm btn-outline btn-edit-room" data-id="${r.id}">Editar</button>
            <button class="btn btn-sm btn-danger btn-delete-room" data-id="${r.id}">Eliminar</button>
          </td>
        </tr>
      `
      )
      .join('')

    this.render(`
      ${this.pageHeader(
        'Gestión de Salas',
        'Administra las salas del cine.',
        '<button class="btn btn-primary" id="btn-new-room">+ Nueva sala</button>'
      )}
      ${this.tableCard(
        `${this.rooms.length} sala${this.rooms.length !== 1 ? 's' : ''} registradas`,
        'Las funciones deben estar asociadas a una sala existente.',
        `<table class="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Capacidad</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`
      )}
      <div id="room-modal" class="modal hidden">
        <div class="modal-content card">
          <h3 id="room-modal-title">Nueva sala</h3>
          <p class="modal-subtitle">Define las características de la sala de proyección.</p>
          <form id="room-form" class="form">
            <input type="hidden" id="room-id" />
            ${this.inputField({ id: 'room-name', label: 'Nombre', placeholder: 'Ej: Sala Premium', required: true })}
            ${this.inputField({ id: 'room-capacity', label: 'Capacidad', type: 'number', min: 1, placeholder: '120', required: true })}
            <div class="form-group">
              <label for="room-type">Tipo</label>
              <div class="input-wrapper">
                <select id="room-type" class="input">
                  <option value="2D">2D</option>
                  <option value="3D">3D</option>
                  <option value="IMAX">IMAX</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="room-status">Estado</label>
              <div class="input-wrapper">
                <select id="room-status" class="input">
                  <option value="active">Activa</option>
                  <option value="inactive">Inactiva</option>
                </select>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" id="close-room-modal">Cancelar</button>
              <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    `)
  }

  bindEvents() {
    this.container.querySelector('#btn-new-room')?.addEventListener('click', () => {
      this.openModal()
    })

    this.container.querySelector('#close-room-modal')?.addEventListener('click', () => {
      this.container.querySelector('#room-modal')?.classList.add('hidden')
    })

    this.container.querySelectorAll('.btn-edit-room').forEach((btn) => {
      btn.addEventListener('click', () => {
        const room = this.rooms.find((r) => r.id === Number(btn.dataset.id))
        if (room) this.openModal(room)
      })
    })

    this.container.querySelectorAll('.btn-delete-room').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id)
        const confirmed = await this.confirmDelete(
          'Esta acción no se puede deshacer. ¿Deseas eliminar esta sala?',
          'Eliminar sala'
        )
        if (!confirmed) return

        try {
          await this.services.roomService.remove(id)
          this.rooms = this.removeItemById(this.rooms, id)
          this.renderView()
          Toast.success('Sala eliminada')
        } catch (error) {
          Toast.error(error.message)
        }
      })
    })

    this.container.querySelector('#room-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()
      const id = this.container.querySelector('#room-id').value

      if (id) {
        const confirmed = await this.confirmUpdate(
          'Se guardarán los cambios realizados en esta sala.',
          'Actualizar sala'
        )
        if (!confirmed) return
      }

      const payload = {
        name: this.container.querySelector('#room-name').value.trim(),
        capacity: Number(this.container.querySelector('#room-capacity').value),
        type: this.container.querySelector('#room-type').value,
        status: this.container.querySelector('#room-status').value,
      }

      try {
        const saved = id
          ? await this.services.roomService.update(Number(id), payload)
          : await this.services.roomService.create(payload)

        this.upsertItem(this.rooms, saved)
        this.renderView()
        Toast.success(id ? 'Sala actualizada' : 'Sala creada')
      } catch (error) {
        Toast.error(error.message)
      }
    })
  }

  openModal(room = null) {
    this.container.querySelector('#room-modal-title').textContent = room ? 'Editar sala' : 'Nueva sala'
    this.container.querySelector('#room-id').value = room?.id ?? ''
    this.container.querySelector('#room-name').value = room?.name ?? ''
    this.container.querySelector('#room-capacity').value = room?.capacity ?? ''
    this.container.querySelector('#room-type').value = room?.type ?? '2D'
    this.container.querySelector('#room-status').value = room?.status ?? 'active'
    this.container.querySelector('#room-modal')?.classList.remove('hidden')
  }
}
