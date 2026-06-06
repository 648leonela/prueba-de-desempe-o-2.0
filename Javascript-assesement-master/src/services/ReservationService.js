import { ApiClient } from '../core/ApiClient.js'
import { RESERVATION_STATUS } from '../config/constants.js'
import { Reservation } from '../models/Reservation.js'
import { ShowtimeService } from './ShowtimeService.js'

/**
 * Reservation service with business rules for seat management.
 */
export class ReservationService extends ApiClient {
  constructor() {
    super()
    this.showtimeService = new ShowtimeService()
  }

  async getAll() {
    const data = await this.get('/reservations')
    return data.map(Reservation.fromApi)
  }

  async getByUserId(userId) {
    const data = await this.get(`/reservations?userId=${userId}`)
    return data.map(Reservation.fromApi)
  }

  async getById(id) {
    const data = await this.get(`/reservations/${id}`)
    return Reservation.fromApi(data)
  }

  async create({ user, showtime, tickets }) {
    if (!showtime.canAcceptReservations()) {
      throw new Error('This showtime is not available for reservations')
    }

    if (tickets > showtime.availableSeats) {
      throw new Error(`Only ${showtime.availableSeats} seats available`)
    }

    if (tickets < 1) {
      throw new Error('You must reserve at least 1 ticket')
    }

    const reservation = await this.post('/reservations', {
      userId: user.id,
      userName: user.name,
      showtimeId: showtime.id,
      movie: showtime.movie,
      showtimeDate: showtime.date,
      showtimeTime: showtime.time,
      tickets,
      reservationDate: new Date().toISOString(),
      status: RESERVATION_STATUS.PENDING,
    })

    await super.patch(`/showtimes/${showtime.id}`, {
      availableSeats: showtime.availableSeats - tickets,
    })

    return Reservation.fromApi(reservation)
  }

  async updateReservation(id, updates, currentUser, isAdmin = false) {
    const reservation = await this.getById(id)
    const showtime = await this.showtimeService.getById(reservation.showtimeId)

    if (reservation.isCancelled()) {
      throw new Error('Cancelled reservations cannot be reactivated or modified')
    }

    if (!isAdmin && !reservation.canBeModifiedByUser(currentUser.id)) {
      throw new Error('You cannot modify this reservation')
    }

    if (updates.tickets !== undefined && updates.tickets !== reservation.tickets) {
      const diff = updates.tickets - reservation.tickets

      if (updates.tickets < 1) {
        throw new Error('You must reserve at least 1 ticket')
      }

      if (diff > 0 && diff > showtime.availableSeats) {
        throw new Error(`Only ${showtime.availableSeats} additional seats available`)
      }

      await super.patch(`/showtimes/${showtime.id}`, {
        availableSeats: showtime.availableSeats - diff,
      })
    }

    const data = await super.patch(`/reservations/${id}`, updates)
    return Reservation.fromApi(data)
  }

  async cancel(id, currentUser, isAdmin = false) {
    const reservation = await this.getById(id)

    if (reservation.isCancelled()) {
      throw new Error('Reservation is already cancelled')
    }

    if (!isAdmin && reservation.userId !== currentUser.id) {
      throw new Error('You cannot cancel this reservation')
    }

    const showtime = await this.showtimeService.getById(reservation.showtimeId)

    await super.patch(`/showtimes/${showtime.id}`, {
      availableSeats: showtime.availableSeats + reservation.tickets,
    })

    const data = await super.patch(`/reservations/${id}`, {
      status: RESERVATION_STATUS.CANCELLED,
    })

    return Reservation.fromApi(data)
  }

  async confirm(id) {
    const reservation = await this.getById(id)

    if (reservation.isCancelled()) {
      throw new Error('Cannot confirm a cancelled reservation')
    }

    const data = await super.patch(`/reservations/${id}`, {
      status: RESERVATION_STATUS.CONFIRMED,
    })

    return Reservation.fromApi(data)
  }

  async adminUpdate(id, updates) {
    const reservation = await this.getById(id)

    if (reservation.isCancelled() && updates.status !== RESERVATION_STATUS.CANCELLED) {
      throw new Error('Cancelled reservations cannot be reactivated')
    }

    if (updates.status === RESERVATION_STATUS.CANCELLED && !reservation.isCancelled()) {
      return this.cancel(id, null, true)
    }

    if (updates.tickets !== undefined) {
      return this.updateReservation(id, updates, null, true)
    }

    const data = await super.patch(`/reservations/${id}`, updates)
    return Reservation.fromApi(data)
  }

  async remove(id) {
    return super.delete(`/reservations/${id}`)
  }
}
