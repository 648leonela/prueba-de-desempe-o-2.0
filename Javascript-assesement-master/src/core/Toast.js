/**
 * Simple toast notification system (bonus feature).
 */
export class Toast {
  static container = null

  static init() {
    if (this.container) return
    this.container = document.createElement('div')
    this.container.id = 'toast-container'
    this.container.className =
      'fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none'
    document.body.appendChild(this.container)
  }

  static show(message, type = 'info', duration = 3500) {
    this.init()

    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-red-600 text-white',
      warning: 'bg-amber-500 text-white',
      info: 'bg-indigo-600 text-white',
    }

    const toast = document.createElement('div')
    toast.className = `toast-item px-4 py-3 rounded-lg shadow-lg text-sm font-medium pointer-events-auto ${colors[type] || colors.info}`
    toast.textContent = message
    this.container.appendChild(toast)

    requestAnimationFrame(() => toast.classList.add('toast-visible'))

    setTimeout(() => {
      toast.classList.remove('toast-visible')
      setTimeout(() => toast.remove(), 300)
    }, duration)
  }

  static success(message) {
    this.show(message, 'success')
  }

  static error(message) {
    this.show(message, 'error')
  }

  static warning(message) {
    this.show(message, 'warning')
  }

  static info(message) {
    this.show(message, 'info')
  }
}
