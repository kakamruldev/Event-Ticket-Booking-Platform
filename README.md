# EventHive — Event & Ticket Booking Platform

EventHive is a modular backend API for discovering community events and reserving tickets. It gives event organizers tools to publish and manage events, while attendees can browse events, book available seats, and manage their bookings.

The project is built with TypeScript, Express 5, and PostgreSQL. It uses PostgreSQL transactions to keep ticket inventory and booking records consistent, and JWT authentication to protect role-restricted operations.

## Project Links

- **Repository:** [Event-Ticket-Booking-Platform](https://github.com/kakamruldev/Event-Ticket-Booking-Platform)
- **Live deployment Render:** [EventHive API](https://event-ticket-booking-platform-4n1u.onrender.com/)
- **Live deployment Vercel:** [EventHive API](https://event-ticket-booking-platform-szzj.vercel.app/)
- **Live deployment:** [video 01](https://drive.google.com/file/d/1lO4mY5FlmoTLvH8fRfYJra5aiaIM7UTc/view?usp=drive_link) & [video 02](https://drive.google.com/file/d/1nJ77aLhZUzoR6-_1_1rY9viTsNcAI5Bw/view?usp=drive_link)
## Features

- Account registration with attendee and organizer roles
- Login with bcrypt password verification and JWT authentication
- Public event browsing and event details
- Organizer event creation, updates, and deletion endpoints
- Ticket booking with availability checks and calculated totals
- Booking history for the authenticated user
- Booking cancellation with ticket inventory restoration
- PostgreSQL-backed persistence using the native `pg` driver
- Parameterized SQL queries for database operations
- Centralized handling for unmatched routes and unexpected errors

## Technology

- Node.js
- TypeScript with strict compiler settings
- Express 5
- PostgreSQL and `pg.Pool`
- bcrypt
- JSON Web Token (`jsonwebtoken`)
- dotenv

## Getting Started

### Prerequisites

- Node.js 22 or later
- npm
- A PostgreSQL database

### Installation

```bash
npm install
```

Create a `.env` file in the project root and configure the database and authentication settings:

```env
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/database
DATABASE_URL_POOLED=postgresql://user:password@host:5432/database
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
```

The database configuration currently reads `DATABASE_URL_POOLED` for the PostgreSQL connection. Keep credentials private and do not commit your `.env` file.

### Run locally

```bash
npm run dev
```

The API listens on the port configured by `PORT` (3000 if no port is configured). The root endpoint is `GET /`.

### Build and start

```bash
npm run build
npm start
```

## API Overview

All API routes use the `/api/v1` prefix. Protected routes accept a JWT in the `Authorization` header as either `Bearer <token>` or `<token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Register an attendee or organizer |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and receive a JWT |
| `POST` | `/api/v1/events` | Organizer | Create an event |
| `GET` | `/api/v1/events` | Public | Browse events |
| `GET` | `/api/v1/events/:id` | Public | Retrieve an event |
| `PATCH` | `/api/v1/events/:id` | Organizer | Update an event |
| `DELETE` | `/api/v1/events/:id` | Organizer | Delete an event |
| `POST` | `/api/v1/bookings` | Authenticated | Book event tickets |
| `GET` | `/api/v1/bookings` | Authenticated | View the current user’s bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated | Cancel an owned booking |

### Example: Create a booking

```http
POST /api/v1/bookings
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## Roles

- **Attendee:** Register, log in, browse events, book tickets, view booking history, and cancel owned bookings.
- **Organizer:** Use attendee capabilities and manage events. Organizers cannot book tickets for their own events.

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/          # Environment configuration
├── db/              # PostgreSQL pool and table initialization
├── middleware/      # Authentication, request typing, and error handling
├── modules/
│   ├── auth/        # Login
│   ├── booking/     # Booking, history, cancellation
│   ├── event/       # Event endpoints
│   └── user/        # Registration
├── types/           # Shared types and role constants
└── utils/           # Response helpers and application errors
```

The feature modules follow a route, controller, and service structure. Database access is implemented with PostgreSQL queries and a shared connection pool.

## Error Responses

Responses use a JSON structure with a success flag and a descriptive message. Successful operations include a `data` property. Errors return an appropriate HTTP status code and a message; unexpected errors are reported as internal server errors.

## License

This project is provided for educational and assignment purposes. The repository currently identifies its license as ISC.
