import { ROLES, ROUTES } from '../config/constants.js'

/**
 * Route guard factory for authentication and role-based access.
 */
export class AuthGuard {
  constructor(sessionManager) {
    this.session = sessionManager
  }

  create() {
    return (path, meta = {}) => {
      const user = this.session.getUser()
      const isAuthenticated = !!user
      const requiresAuth = meta.requiresAuth ?? false
      const requiredRole = meta.role ?? null

      if (path === ROUTES.LOGIN && isAuthenticated) {
        return {
          redirect: user.role === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SHOWTIMES,
        }
      }

      if (requiresAuth && !isAuthenticated) {
        return { redirect: ROUTES.LOGIN }
      }

      if (requiredRole && user?.role !== requiredRole) {
        return {
          redirect: user?.role === ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SHOWTIMES,
        }
      }

      return null
    }
  }
}
