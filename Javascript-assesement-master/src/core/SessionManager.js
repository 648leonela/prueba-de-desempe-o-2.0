import { SESSION_KEYS } from '../config/constants.js'

/**
 * Handles session persistence using localStorage or sessionStorage.
 */
export class SessionManager {
  getStorage(remember = false) {
    return remember ? localStorage : sessionStorage
  }

  saveUser(user, remember = false) {
    const storage = this.getStorage(remember)
    storage.setItem(SESSION_KEYS.USER, JSON.stringify(user))
    localStorage.setItem(SESSION_KEYS.REMEMBER, String(remember))
  }

  getUser() {
    const remember = localStorage.getItem(SESSION_KEYS.REMEMBER) === 'true'
    const storage = this.getStorage(remember)
    const raw = storage.getItem(SESSION_KEYS.USER)
    if (!raw) return null

    try {
      return JSON.parse(raw)
    } catch {
      this.clearSession()
      return null
    }
  }

  isAuthenticated() {
    return this.getUser() !== null
  }

  clearSession() {
    localStorage.removeItem(SESSION_KEYS.USER)
    sessionStorage.removeItem(SESSION_KEYS.USER)
    localStorage.removeItem(SESSION_KEYS.REMEMBER)
  }
}
