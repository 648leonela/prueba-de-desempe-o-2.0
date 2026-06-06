export const API_BASE_URL = 'http://localhost:3001'

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
}

export const SHOWTIME_STATUS = {
  ACTIVE: 'active',
  CANCELLED: 'cancelled',
}

export const RESERVATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
}

export const ROUTES = {
  LOGIN: '/login',
  SHOWTIMES: '/showtimes',
  MY_RESERVATIONS: '/my-reservations',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_SHOWTIMES: '/admin/showtimes',
  ADMIN_RESERVATIONS: '/admin/reservations',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_USERS: '/admin/users',
}

export const SESSION_KEYS = {
  USER: 'cinebook_user',
  REMEMBER: 'cinebook_remember',
}
