import { API_BASE_URL } from '../config/constants.js'

/**
 * Base HTTP client using Fetch API.
 * Other service classes extend this to reuse request logic.
 */
export class ApiClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`
    const config = {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.message || `Request failed: ${response.status}`)
      }

      if (response.status === 204) return null
      return response.json()
    } catch (error) {
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to API. Make sure json-server is running on port 3001.')
      }
      throw error
    }
  }

  get(endpoint) {
    return this.request(endpoint)
  }

  post(endpoint, data) {
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(data) })
  }

  put(endpoint, data) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(data) })
  }

  patch(endpoint, data) {
    return this.request(endpoint, { method: 'PATCH', body: JSON.stringify(data) })
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' })
  }
}
