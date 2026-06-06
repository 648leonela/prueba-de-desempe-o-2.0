import { ROLES } from '../config/constants.js'

export class User {
  constructor({ id, username, name, email, role }) {
    this.id = id
    this.username = username
    this.name = name
    this.email = email
    this.role = role
  }

  isAdmin() {
    return this.role === ROLES.ADMIN
  }

  isUser() {
    return this.role === ROLES.USER
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      name: this.name,
      email: this.email,
      role: this.role,
    }
  }

  static fromApi(data) {
    return new User(data)
  }
}
