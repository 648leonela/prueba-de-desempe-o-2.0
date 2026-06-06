import { BaseView } from './BaseView.js'
import { Toast } from '../core/Toast.js'
import { ROLES, ROUTES } from '../config/constants.js'
import { ASSETS } from '../config/assets.js'

export class LoginView extends BaseView {
  async mount() {
    this.render(`
      <div class="login-page">
        <div class="login-hero">
          <img src="${ASSETS.peopleInCinema}" alt="Público disfrutando una película en el cine" class="login-hero-img" />
          <div class="login-hero-overlay">
            <h2>Tu próxima función te espera</h2>
            <p>Reserva entradas y gestiona funciones desde un solo lugar.</p>
          </div>
        </div>
        <div class="login-panel">
          <div class="login-card card">
            <div class="login-header">
              <span class="login-icon">🎬</span>
              <h1>CineBook</h1>
              <p>Gestión de funciones y reservas de cine</p>
            </div>
            <form id="login-form" class="form">
              ${this.inputField({
                id: 'username',
                name: 'username',
                label: 'Usuario',
                placeholder: 'Ingresa tu usuario',
                required: true,
                extraClass: 'input-lg',
              })}
              ${this.passwordField({
                id: 'password',
                name: 'password',
                label: 'Contraseña',
                placeholder: 'Ingresa tu contraseña',
                required: true,
              })}
              <div class="form-group checkbox-group">
                <label>
                  <input type="checkbox" id="remember" name="remember" />
                  Recordarme (localStorage)
                </label>
              </div>
              <p id="login-error" class="form-error hidden"></p>
              <button type="submit" class="btn btn-primary btn-block">Iniciar sesión</button>
            </form>
          </div>
        </div>
      </div>
    `)
  }

  bindEvents() {
    this.bindPasswordToggle('password')

    this.container.querySelector('#login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()
      const form = e.target
      const username = form.username.value.trim()
      const password = form.password.value
      const remember = form.remember.checked
      const errorEl = this.container.querySelector('#login-error')

      errorEl.classList.add('hidden')

      try {
        const user = await this.services.authService.login(username, password)
        this.services.sessionManager.saveUser(user.toJSON(), remember)
        Toast.success(`¡Bienvenido, ${user.name}!`)

        const redirect =
          user.role === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SHOWTIMES
        this.services.router.navigate(redirect)
      } catch (error) {
        errorEl.textContent = error.message
        errorEl.classList.remove('hidden')
        Toast.error(error.message)
      }
    })
  }
}
