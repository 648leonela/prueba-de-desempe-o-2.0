# CineBook — Cinema Showtimes & Reservations SPA

A Single Page Application for managing cinema showtimes and ticket reservations, built with Vanilla JavaScript and Object-Oriented Programming principles.

## Description

CineBook is a web platform that allows cinema customers to browse showtimes, book tickets, and manage their reservations, while administrators can manage showtimes, reservations, rooms, and view occupancy statistics.

The application consumes a simulated REST API powered by **json-server** and implements role-based access control, session persistence, hash-based routing, and business rules for seat availability.

## Technologies Used

- **Vite** — Build tool and dev server
- **Vanilla JavaScript (ES Modules)** — Application logic with OOP architecture
- **Tailwind CSS v4** — Utility-first styling (via `@tailwindcss/vite`)
- **json-server** — Mock REST API
- **Fetch API** — HTTP client
- **Hash Router** — Client-side navigation without page reloads
- **localStorage / sessionStorage** — Session persistence

## Installation

```bash
npm install
```

## Running the Project

Start both the API server and the Vite dev server:

```bash
npm start
```

Or run them separately in two terminals:

```bash
# Terminal 1 — API (port 3001)
npm run api

# Terminal 2 — Frontend (port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Running json-server

```bash
npm run api
```

This watches `db/db.json` on port **3001** with a 300ms delay to simulate network latency.

**Base URL:** `http://localhost:3001`

## API Endpoints

The REST API is provided by [json-server](https://github.com/json-server/json-server). All endpoints return JSON. Standard HTTP methods are supported for each resource.

> **Note:** Business rules (seat availability, reservation validation, role checks) are enforced on the **frontend**. json-server only persists data.

### Authentication

Login is simulated by querying users with matching credentials:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users?username={username}&password={password}` | Validate credentials and retrieve user profile |

**Example:**

```http
GET /users?username=admin&password=admin123
```

**Response (200):**

```json
[
  {
    "id": 1,
    "username": "admin",
    "password": "admin123",
    "role": "admin",
    "name": "Carlos Admin",
    "email": "admin@cinebook.com"
  }
]
```

Returns an empty array `[]` when credentials are invalid.

---

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users` | List all users |
| `GET` | `/users/:id` | Get user by ID |
| `POST` | `/users` | Create user |
| `PUT` | `/users/:id` | Replace user |
| `PATCH` | `/users/:id` | Partial update |
| `DELETE` | `/users/:id` | Delete user |

**User object:**

```json
{
  "id": 1,
  "username": "maria",
  "password": "user123",
  "role": "user",
  "name": "María García",
  "email": "maria@email.com"
}
```

| Field | Type | Values |
|-------|------|--------|
| `role` | string | `admin`, `user` |

---

### Rooms

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/rooms` | List all rooms |
| `GET` | `/rooms/:id` | Get room by ID |
| `POST` | `/rooms` | Create room |
| `PUT` | `/rooms/:id` | Replace room |
| `PATCH` | `/rooms/:id` | Partial update |
| `DELETE` | `/rooms/:id` | Delete room |

**Room object:**

```json
{
  "id": 1,
  "name": "Sala Premium",
  "capacity": 120,
  "type": "IMAX",
  "status": "active"
}
```

| Field | Type | Values |
|-------|------|--------|
| `type` | string | `2D`, `3D`, `IMAX` |
| `status` | string | `active`, `inactive` |

---

### Showtimes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/showtimes` | List all showtimes |
| `GET` | `/showtimes?status=active` | List active showtimes only |
| `GET` | `/showtimes/:id` | Get showtime by ID |
| `POST` | `/showtimes` | Create showtime |
| `PUT` | `/showtimes/:id` | Replace showtime |
| `PATCH` | `/showtimes/:id` | Partial update (e.g. `availableSeats`) |
| `DELETE` | `/showtimes/:id` | Delete showtime |

**Showtime object:**

```json
{
  "id": 1,
  "movie": "Dune: Part Three",
  "roomId": 1,
  "room": "Sala Premium",
  "date": "2026-06-15",
  "time": "19:00",
  "totalCapacity": 120,
  "availableSeats": 115,
  "status": "active"
}
```

| Field | Type | Values |
|-------|------|--------|
| `status` | string | `active`, `cancelled` |

**Create example:**

```http
POST /showtimes
Content-Type: application/json

{
  "movie": "New Movie",
  "roomId": 1,
  "room": "Sala Premium",
  "date": "2026-06-20",
  "time": "20:00",
  "totalCapacity": 120,
  "availableSeats": 120,
  "status": "active"
}
```

---

### Reservations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/reservations` | List all reservations |
| `GET` | `/reservations?userId={id}` | List reservations by user |
| `GET` | `/reservations/:id` | Get reservation by ID |
| `POST` | `/reservations` | Create reservation |
| `PUT` | `/reservations/:id` | Replace reservation |
| `PATCH` | `/reservations/:id` | Partial update (status, tickets, etc.) |
| `DELETE` | `/reservations/:id` | Delete reservation |

**Reservation object:**

```json
{
  "id": 1,
  "userId": 2,
  "userName": "María García",
  "showtimeId": 1,
  "movie": "Dune: Part Three",
  "showtimeDate": "2026-06-15",
  "showtimeTime": "19:00",
  "tickets": 3,
  "reservationDate": "2026-06-01T10:30:00.000Z",
  "status": "confirmed"
}
```

| Field | Type | Values |
|-------|------|--------|
| `status` | string | `pending`, `confirmed`, `cancelled` |

**Create example:**

```http
POST /reservations
Content-Type: application/json

{
  "userId": 2,
  "userName": "María García",
  "showtimeId": 1,
  "movie": "Dune: Part Three",
  "showtimeDate": "2026-06-15",
  "showtimeTime": "19:00",
  "tickets": 2,
  "reservationDate": "2026-06-05T12:00:00.000Z",
  "status": "pending"
}
```

**Confirm reservation:**

```http
PATCH /reservations/1
Content-Type: application/json

{ "status": "confirmed" }
```

**Cancel reservation:**

```http
PATCH /reservations/1
Content-Type: application/json

{ "status": "cancelled" }
```

When a reservation is created, updated, or cancelled, the app also updates the related showtime via:

```http
PATCH /showtimes/:id
Content-Type: application/json

{ "availableSeats": 113 }
```

---

### Quick reference

| Resource | Base path |
|----------|-----------|
| Users | `http://localhost:3001/users` |
| Rooms | `http://localhost:3001/rooms` |
| Showtimes | `http://localhost:3001/showtimes` |
| Reservations | `http://localhost:3001/reservations` |

## Test Users

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | `admin`  | `admin123` |
| User  | `maria`  | `user123`  |
| User  | `pedro`  | `user123`  |

Check **"Remember me"** on login to persist the session in `localStorage`. Without it, the session is stored in `sessionStorage`.

## Project Structure

```
├── db/
│   └── db.json                 # Mock database (users, rooms, showtimes, reservations)
├── src/
│   ├── app.js                  # Main App class — orchestrates routing and views
│   ├── main.js                 # Entry point
│   ├── config/
│   │   └── constants.js        # Routes, roles, status enums
│   ├── core/
│   │   ├── ApiClient.js        # Base HTTP client (Fetch)
│   │   ├── Router.js           # Hash-based SPA router with guards
│   │   ├── SessionManager.js   # localStorage / sessionStorage handler
│   │   └── Toast.js            # Toast notification system
│   ├── guards/
│   │   └── AuthGuard.js        # Route protection by auth & role
│   ├── models/
│   │   ├── User.js             # User entity with role helpers
│   │   ├── Showtime.js         # Showtime entity with business logic
│   │   ├── Reservation.js      # Reservation entity with edit rules
│   │   └── Room.js             # Room entity
│   ├── services/
│   │   ├── AuthService.js      # Authentication against json-server
│   │   ├── ShowtimeService.js  # Showtime CRUD
│   │   ├── ReservationService.js # Reservation CRUD + seat management
│   │   ├── RoomService.js      # Room CRUD (bonus)
│   │   ├── UserService.js      # User listing (bonus)
│   │   └── StatsService.js     # Dashboard statistics (bonus)
│   ├── views/
│   │   ├── BaseView.js         # Abstract base view class
│   │   ├── LoginView.js
│   │   ├── ShowtimesView.js    # User: browse & book
│   │   ├── MyReservationsView.js
│   │   ├── AdminDashboardView.js
│   │   ├── AdminShowtimesView.js
│   │   ├── AdminReservationsView.js
│   │   ├── AdminRoomsView.js
│   │   └── AdminUsersView.js
│   └── components/
│       ├── Navbar.js
│       └── Layout.js
├── index.html
├── vite.config.js
└── package.json
```

## Role Permissions

### Admin (`admin`)

- View all reservations
- Create, edit, and delete showtimes
- Approve or cancel any reservation
- Manage cinema rooms (CRUD)
- View all registered users
- Access dashboard with occupancy statistics

### User (`user`)

- Browse active showtimes (cartelera)
- Create reservations for available showtimes
- View only their own reservations
- Edit their own active reservations (before showtime starts)
- Cancel their own reservations
- **Cannot** access admin modules, manage showtimes/rooms, or view other users' reservations

## Business Rules

- Reservations cannot exceed available seats
- Cancelled showtimes cannot receive new reservations
- Users can only modify active (non-cancelled) reservations before the showtime starts
- Cancelled reservations cannot be reactivated
- Admins can modify any reservation
- Available seats are automatically updated when reservations are created, edited, or cancelled

## Technical Decisions

### Object-Oriented Architecture

The codebase follows OOP principles:

- **Encapsulation**: Each class owns its responsibility (`SessionManager` handles storage, `Router` handles navigation, services handle API calls).
- **Inheritance**: `ApiClient` is the base class extended by all services. `BaseView` is extended by every page view.
- **Polymorphism**: Views override `mount()` and `bindEvents()` with their own behavior while sharing common rendering utilities from `BaseView`.
- **Composition**: The `App` class composes services, router, layout, and guards rather than using a global state store.

### Hash-Based Routing

Hash routing (`#/path`) was chosen for simplicity and zero server configuration. Route guards run before each navigation to enforce authentication and role checks.

### Session Persistence

- **Remember me checked** → `localStorage` (persists across browser restarts)
- **Remember me unchecked** → `sessionStorage` (cleared when tab closes)
- Logout clears both storages completely.

### Seat Management

Since json-server has no server-side business logic, seat availability is managed in `ReservationService` by patching showtime records after each reservation operation.

### Bonus Features Implemented

- Admin dashboard with occupancy statistics
- Dark mode toggle (persisted in localStorage)
- Search filter on showtimes
- Date filter on admin showtimes
- Status filter on admin reservations
- Toast notifications
- Room management module
- User listing module

## Build for Production

```bash
npm run build
npm run preview
```

Note: json-server is for development only. In production you would replace it with a real backend API.
