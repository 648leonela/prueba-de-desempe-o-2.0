import { ApiClient } from '../core/ApiClient.js'
import { User } from '../models/User.js'

export class AuthService extends ApiClient {
  async login(username, password) {
    const users = await this.get(
      `/users?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
    )

    if (!users.length) {
      throw new Error('Invalid username or password')
    }

    const { password: _, ...userData } = users[0]
    return User.fromApi(userData)
  }
}
