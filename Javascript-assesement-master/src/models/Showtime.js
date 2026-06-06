import { SHOWTIME_STATUS } from '../config/constants.js'

export class Showtime {
  constructor(data) {
    Object.assign(this, data)
  }

  isActive() {
    return this.status === SHOWTIME_STATUS.ACTIVE
  }

  isCancelled() {
    return this.status === SHOWTIME_STATUS.CANCELLED
  }

  hasStarted() {
    const showtimeDate = new Date(`${this.date}T${this.time}`)
    return showtimeDate <= new Date()
  }

  canAcceptReservations() {
    return this.isActive() && !this.hasStarted() && this.availableSeats > 0
  }

  getOccupancyRate() {
    if (!this.totalCapacity) return 0
    const occupied = this.totalCapacity - this.availableSeats
    return Math.round((occupied / this.totalCapacity) * 100)
  }

  static fromApi(data) {
    return new Showtime(data)
  }
}
