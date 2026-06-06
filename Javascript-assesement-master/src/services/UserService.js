import { ApiClient } from '../core/ApiClient.js'
import { User } from '../models/User.js'

export class UserService extends ApiClient {
  async getAll() {
    const data = await this.get('/users')
    return data.map(({ password, ...user }) => User.fromApi(user))
  }
}
