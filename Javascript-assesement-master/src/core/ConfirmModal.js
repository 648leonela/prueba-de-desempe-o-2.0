/**
 * Custom confirmation modal — replaces native window.confirm().
 */
export class ConfirmModal {
  static overlay = null
  static resolve = null

  static init() {
    if (this.overlay) return

    this.overlay = document.createElement('div')
    this.overlay.id = 'confirm-modal'
    this.overlay.className = 'confirm-modal hidden'
    this.overlay.innerHTML = `
      <div class="confirm-modal-content card" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
        <div class="confirm-modal-icon" id="confirm-modal-icon">⚠️</div>
        <h3 id="confirm-modal-title">Confirmar acción</h3>
        <p id="confirm-modal-message"></p>
        <div class="confirm-modal-actions">
          <button type="button" class="btn btn-outline" id="confirm-modal-cancel">Cancelar</button>
          <button type="button" class="btn btn-primary" id="confirm-modal-confirm">Confirmar</button>
        </div>
      </div>
    `
    document.body.appendChild(this.overlay)

    this.overlay.querySelector('#confirm-modal-cancel').addEventListener('click', () => {
      this.close(false)
    })

    this.overlay.querySelector('#confirm-modal-confirm').addEventListener('click', () => {
      this.close(true)
    })

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close(false)
    })

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.overlay.classList.contains('hidden')) {
        this.close(false)
      }
    })
  }

  /**
   * @param {Object} options
   * @param {string} options.title
   * @param {string} options.message
   * @param {string} [options.confirmText]
   * @param {string} [options.cancelText]
   * @param {'danger'|'primary'|'warning'} [options.variant]
   * @param {string} [options.icon]
   * @returns {Promise<boolean>}
   */
  static show({
    title = 'Confirmar acción',
    message = '¿Deseas continuar?',
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'primary',
    icon,
  }) {
    this.init()

    const icons = {
      danger: '🗑️',
      primary: '💾',
      warning: '⚠️',
    }

    this.overlay.querySelector('#confirm-modal-title').textContent = title
    this.overlay.querySelector('#confirm-modal-message').textContent = message
    this.overlay.querySelector('#confirm-modal-cancel').textContent = cancelText

    const confirmBtn = this.overlay.querySelector('#confirm-modal-confirm')
    confirmBtn.textContent = confirmText
    confirmBtn.className = `btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`

    this.overlay.querySelector('#confirm-modal-icon').textContent = icon ?? icons[variant] ?? icons.primary

    this.overlay.classList.remove('hidden')
    requestAnimationFrame(() => this.overlay.classList.add('confirm-modal-visible'))

    return new Promise((resolve) => {
      this.resolve = resolve
      confirmBtn.focus()
    })
  }

  static close(result) {
    this.overlay.classList.remove('confirm-modal-visible')
    setTimeout(() => {
      this.overlay.classList.add('hidden')
      this.resolve?.(result)
      this.resolve = null
    }, 200)
  }
}
