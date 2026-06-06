import { ApiClient } from '../core/ApiClient.js'
import { Showtime } from '../models/Showtime.js'

export class ShowtimeService extends ApiClient {
  async getAll() {
    const data = await this.get('/showtimes')
    return data.map(Showtime.fromApi)
  }

  async getActive() {
    const data = await this.get('/showtimes?status=active')
    return data.map(Showtime.fromApi)
  }

  async getById(id) {
    const data = await this.get(`/showtimes/${id}`)
    return Showtime.fromApi(data)
  }

  async create(showtimeData) {
    const data = await this.post('/showtimes', {
      ...showtimeData,
      availableSeats: showtimeData.totalCapacity,
    })
    return Showtime.fromApi(data)
  }

  async update(id, showtimeData) {
    const data = await this.put(`/showtimes/${id}`, { id, ...showtimeData })
    return Showtime.fromApi(data)
  }

  async updateAvailableSeats(id, seats) {
    const data = await super.patch(`/showtimes/${id}`, { availableSeats: seats })
    return Showtime.fromApi(data)
  }

  async remove(id) {
    return super.delete(`/showtimes/${id}`)
  }
}
