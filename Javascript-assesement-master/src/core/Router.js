/**
 * Hash-based SPA router with route guards.
 */
export class Router {
  constructor() {
    this.routes = new Map()
    this.guards = []
    this.notFoundHandler = null
    this.currentRoute = null
  }

  register(path, handler, meta = {}) {
    this.routes.set(path, { handler, meta })
    return this
  }

  useGuard(guardFn) {
    this.guards.push(guardFn)
    return this
  }

  setNotFound(handler) {
    this.notFoundHandler = handler
    return this
  }

  navigate(path) {
    window.location.hash = `#${path}`
  }

  getCurrentPath() {
    return window.location.hash.slice(1) || '/'
  }

  async resolve() {
    const path = this.getCurrentPath()
    const route = this.routes.get(path)

    for (const guard of this.guards) {
      const result = await guard(path, route?.meta)
      if (result && result.redirect) {
        this.navigate(result.redirect)
        return
      }
    }

    if (route) {
      this.currentRoute = path
      await route.handler()
      return
    }

    if (this.notFoundHandler) {
      await this.notFoundHandler()
    }
  }

  start() {
    window.addEventListener('hashchange', () => this.resolve())
    this.resolve()
  }
}
