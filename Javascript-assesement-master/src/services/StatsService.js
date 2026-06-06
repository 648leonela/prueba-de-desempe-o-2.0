import { ApiClient } from '../core/ApiClient.js'

export class StatsService extends ApiClient {
  async getDashboardStats() {
    const [showtimes, reservations, rooms, users] = await Promise.all([
      this.get('/showtimes'),
      this.get('/reservations'),
      this.get('/rooms'),
      this.get('/users'),
    ])

    const activeShowtimes = showtimes.filter((s) => s.status === 'active')
    const activeReservations = reservations.filter((r) => r.status !== 'cancelled')
    const totalCapacity = showtimes.reduce((sum, s) => sum + s.totalCapacity, 0)
    const occupiedSeats = showtimes.reduce(
      (sum, s) => sum + (s.totalCapacity - s.availableSeats),
      0
    )
    const occupancyRate = totalCapacity
      ? Math.round((occupiedSeats / totalCapacity) * 100)
      : 0

    return {
      totalShowtimes: showtimes.length,
      activeShowtimes: activeShowtimes.length,
      totalReservations: reservations.length,
      pendingReservations: reservations.filter((r) => r.status === 'pending').length,
      confirmedReservations: reservations.filter((r) => r.status === 'confirmed').length,
      cancelledReservations: reservations.filter((r) => r.status === 'cancelled').length,
      totalRooms: rooms.length,
      totalUsers: users.length,
      occupancyRate,
      showtimes,
      reservations,
    }
  }
}
