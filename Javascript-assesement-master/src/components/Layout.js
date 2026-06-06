import { Navbar } from './Navbar.js'

export class Layout {
  constructor(sessionManager, router, onThemeToggle) {
    this.navbar = new Navbar(sessionManager, router, onThemeToggle)
    this.session = sessionManager
    this.router = router
  }

  wrap(content) {
    const user = this.session.getUser()
    const nav = user ? this.navbar.render() : ''

    return `
      <div class="app-layout">
        ${nav}
        <main class="main-content">${content}</main>
      </div>
    `
  }

  bindNavEvents(container) {
    this.navbar.bindEvents(container)
  }
}
