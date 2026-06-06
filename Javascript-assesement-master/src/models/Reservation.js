import { RESERVATION_STATUS } from '../config/constants.js'

export class Reservation {
  constructor(data) {
    Object.assign(this, data)
  }

  isPending() {
    return this.status === RESERVATION_STATUS.PENDING
  }

  isConfirmed() {
    return this.status === RESERVATION_STATUS.CONFIRMED
  }

  isCancelled() {
    return this.status === RESERVATION_STATUS.CANCELLED
  }

  isActive() {
    return !this.isCancelled()
  }

  showtimeHasStarted() {
    const showtimeDate = new Date(`${this.showtimeDate}T${this.showtimeTime}`)
    return showtimeDate <= new Date()
  }

  canBeModifiedByUser(userId) {
    return this.userId === userId && this.isActive() && !this.showtimeHasStarted()
  }

  static fromApi(data) {
    return new Reservation(data)
  }
}
