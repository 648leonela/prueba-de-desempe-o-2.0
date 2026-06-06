import { Router } from './core/Router.js'
import { SessionManager } from './core/SessionManager.js'
import { Toast } from './core/Toast.js'
import { ConfirmModal } from './core/ConfirmModal.js'
import { AuthGuard } from './guards/AuthGuard.js'
import { Layout } from './components/Layout.js'
import { AuthService } from './services/AuthService.js'
import { ShowtimeService } from './services/ShowtimeService.js'
import { ReservationService } from './services/ReservationService.js'
import { RoomService } from './services/RoomService.js'
import { UserService } from './services/UserService.js'
import { StatsService } from './services/StatsService.js'
import { LoginView } from './views/LoginView.js'
import { ShowtimesView } from './views/ShowtimesView.js'
import { MyReservationsView } from './views/MyReservationsView.js'
import { AdminDashboardView } from './views/AdminDashboardView.js'
import { AdminShowtimesView } from './views/AdminShowtimesView.js'
import { AdminReservationsView } from './views/AdminReservationsView.js'
import { AdminRoomsView } from './views/AdminRoomsView.js'
import { AdminUsersView } from './views/AdminUsersView.js'
import { ROLES, ROUTES } from './config/constants.js'

/**
 * Main application class — orchestrates routing, services, and views.
 */
export class App {
  constructor(rootElement) {
    this.root = rootElement
    this.sessionManager = new SessionManager()
    this.router = new Router()
    this.layout = new Layout(this.sessionManager, this.router, () => this.toggleTheme())

    this.services = {
      authService: new AuthService(),
      showtimeService: new ShowtimeService(),
      reservationService: new ReservationService(),
      roomService: new RoomService(),
      userService: new UserService(),
      statsService: new StatsService(),
      sessionManager: this.sessionManager,
      router: this.router,
    }

    this.initTheme()
    this.setupRoutes()
  }

  initTheme() {
    const saved = localStorage.getItem('cinebook_theme')
    if (saved === 'dark') {
      document.documentElement.classList.add('dark')
    }
  }

  toggleTheme() {
    document.documentElement.classList.toggle('dark')
    const isDark = document.documentElement.classList.contains('dark')
    localStorage.setItem('cinebook_theme', isDark ? 'dark' : 'light')

    const btn = document.querySelector('#theme-toggle')
    if (btn) btn.textContent = isDark ? '☀️' : '🌙'
  }

  setupRoutes() {
    const authGuard = new AuthGuard(this.sessionManager)

    this.router
      .useGuard(authGuard.create())
      .register(ROUTES.LOGIN, () => this.renderView(LoginView), { requiresAuth: false })
      .register(ROUTES.SHOWTIMES, () => this.renderView(ShowtimesView), {
        requiresAuth: true,
        role: ROLES.USER,
      })
      .register(ROUTES.MY_RESERVATIONS, () => this.renderView(MyReservationsView), {
        requiresAuth: true,
        role: ROLES.USER,
      })
      .register(ROUTES.ADMIN_DASHBOARD, () => this.renderView(AdminDashboardView), {
        requiresAuth: true,
        role: ROLES.ADMIN,
      })
      .register(ROUTES.ADMIN_SHOWTIMES, () => this.renderView(AdminShowtimesView), {
        requiresAuth: true,
        role: ROLES.ADMIN,
      })
      .register(ROUTES.ADMIN_RESERVATIONS, () => this.renderView(AdminReservationsView), {
        requiresAuth: true,
        role: ROLES.ADMIN,
      })
      .register(ROUTES.ADMIN_ROOMS, () => this.renderView(AdminRoomsView), {
        requiresAuth: true,
        role: ROLES.ADMIN,
      })
      .register(ROUTES.ADMIN_USERS, () => this.renderView(AdminUsersView), {
        requiresAuth: true,
        role: ROLES.ADMIN,
      })
      .setNotFound(() => this.handleNotFound())
  }

  async renderView(ViewClass) {
    const contentContainer = document.createElement('div')
    contentContainer.className = 'view-container'

    const isLogin = ViewClass === LoginView
    let viewContent = document.createElement('div')

    if (isLogin) {
      this.root.innerHTML = ''
      this.root.appendChild(viewContent)
    } else {
      contentContainer.innerHTML = this.layout.wrap('')
      this.root.innerHTML = ''
      this.root.appendChild(contentContainer)
      viewContent = contentContainer.querySelector('.main-content')
      this.layout.bindNavEvents(contentContainer)

      const isDark = document.documentElement.classList.contains('dark')
      const themeBtn = contentContainer.querySelector('#theme-toggle')
      if (themeBtn) themeBtn.textContent = isDark ? '☀️' : '🌙'
    }

    const view = new ViewClass(viewContent, this.services)
    await view.mount()
  }

  handleNotFound() {
    const user = this.sessionManager.getUser()
    if (!user) {
      this.router.navigate(ROUTES.LOGIN)
      return
    }

    const redirect = user.role === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SHOWTIMES
    this.router.navigate(redirect)
  }

  start() {
    Toast.init()
    ConfirmModal.init()

    if (!window.location.hash) {
      const user = this.sessionManager.getUser()
      if (user) {
        const defaultRoute =
          user.role === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SHOWTIMES
        this.router.navigate(defaultRoute)
      } else {
        this.router.navigate(ROUTES.LOGIN)
      }
    }

    this.router.start()
  }
}
