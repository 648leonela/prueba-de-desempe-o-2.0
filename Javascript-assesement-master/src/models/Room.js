export class Room {
  constructor(data) {
    Object.assign(this, data)
  }

  isActive() {
    return this.status === 'active'
  }

  static fromApi(data) {
    return new Room(data)
  }
}
