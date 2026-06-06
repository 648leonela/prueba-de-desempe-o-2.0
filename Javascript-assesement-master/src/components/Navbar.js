import { ROLES, ROUTES } from '../config/constants.js'

export class Navbar {
  constructor(sessionManager, router, onThemeToggle) {
    this.session = sessionManager
    this.router = router
    this.onThemeToggle = onThemeToggle
  }

  render() {
    const user = this.session.getUser()
    if (!user) return ''

    const isAdmin = user.role === ROLES.ADMIN

    const links = isAdmin
      ? [
          { route: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard', icon: '📊' },
          { route: ROUTES.ADMIN_SHOWTIMES, label: 'Funciones', icon: '🎬' },
          { route: ROUTES.ADMIN_RESERVATIONS, label: 'Reservas', icon: '🎫' },
          { route: ROUTES.ADMIN_ROOMS, label: 'Salas', icon: '🏛️' },
          { route: ROUTES.ADMIN_USERS, label: 'Usuarios', icon: '👥' },
        ]
      : [
          { route: ROUTES.SHOWTIMES, label: 'Cartelera', icon: '🎬' },
          { route: ROUTES.MY_RESERVATIONS, label: 'Mis Reservas', icon: '🎫' },
        ]

    const navLinks = links
      .map(
        (l) =>
          `<a href="#${l.route}" class="nav-link" data-route="${l.route}"><span class="nav-icon">${l.icon}</span> ${l.label}</a>`
      )
      .join('')

    return `
      <nav class="navbar">
        <div class="navbar-brand">
          <span class="brand-icon">🎬</span>
          <span class="brand-text">CineBook</span>
        </div>
        <div class="navbar-links">${navLinks}</div>
        <div class="navbar-actions">
          <button type="button" id="theme-toggle" class="btn-icon" title="Cambiar tema" aria-label="Cambiar tema">🌙</button>
          <span class="user-badge">${user.name} · ${isAdmin ? 'Admin' : 'Usuario'}</span>
          <button type="button" id="logout-btn" class="btn btn-outline btn-sm">Salir</button>
        </div>
      </nav>
    `
  }

  bindEvents(container) {
    container.querySelector('#logout-btn')?.addEventListener('click', () => {
      this.session.clearSession()
      this.router.navigate('/login')
    })

    container.querySelector('#theme-toggle')?.addEventListener('click', () => {
      this.onThemeToggle?.()
    })

    const currentPath = this.router.getCurrentPath()
    container.querySelectorAll('.nav-link').forEach((link) => {
      if (link.dataset.route === currentPath) {
        link.classList.add('active')
      }
    })
  }
}
