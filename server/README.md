# Meeting Room Booking System — API

NestJS + Prisma 7 + PostgreSQL backend for a single-meeting-room booking system with role-based access control (JWT).

## Tech stack

- **NestJS 11** (Express) — HTTP API
- **Prisma 7** + PostgreSQL — data layer (`@prisma/adapter-pg` driver adapter)
- **JWT auth** — `@nestjs/jwt` + `passport-jwt`, passwords hashed with `bcrypt`
- **class-validator / class-transformer** — request validation
- **Swagger** — interactive API docs at `/api/docs`

## Running locally

```bash
cd server
yarn install

# 1. Start a Postgres database. Easiest: the bundled Prisma dev server
npx prisma dev          # keep this running; copy the printed postgres:// URL

# 2. Configure environment
cp .env.example .env    # set DATABASE_URL / DIRECT_DATABASE_URL + JWT_SECRET

# 3. Create tables + generate client + seed demo users
yarn db:push
yarn db:generate
yarn db:seed

# 4. Run
yarn start:dev          # or: yarn build && yarn start:prod
```

The API listens on `http://localhost:4000` (configurable via `PORT`). Swagger UI: `http://localhost:4000/api/docs`.

### Seeded demo accounts

| Name    | Password   | Role  |
|---------|------------|-------|
| `admin` | `admin123` | ADMIN |
| `owner` | `owner123` | OWNER |
| `alice` | `alice123` | USER  |
| `bob`   | `bob12345` | USER  |

## API overview

All endpoints except `POST /auth/login` require `Authorization: Bearer <token>`.

| Method | Path                | Access       | Description |
|--------|---------------------|--------------|-------------|
| POST   | `/auth/login`       | public       | Login with name + password, returns JWT |
| GET    | `/auth/me`          | any role     | Current user |
| GET    | `/bookings`         | any role     | List all bookings (with creator info) |
| POST   | `/bookings`         | any role     | Create a booking |
| DELETE | `/bookings/:id`     | own: any role; any: OWNER/ADMIN | Delete a booking |
| GET    | `/bookings/grouped` | OWNER, ADMIN | Bookings grouped by user |
| GET    | `/bookings/summary` | OWNER, ADMIN | Total bookings + minutes booked per user |
| GET    | `/users`            | ADMIN        | List users |
| POST   | `/users`            | ADMIN        | Create user (name, password, role) |
| PATCH  | `/users/:id/role`   | ADMIN        | Change a user's role |
| DELETE | `/users/:id`        | ADMIN        | Delete user **and all their bookings** |

All permission checks are enforced server-side by `JwtAuthGuard` (authentication) and `RolesGuard` (role authorization). Ownership checks for booking deletion happen in the service layer.

## Documented decisions

- **Auth / "logged-in user":** Login with name + password returns a signed JWT (default expiry 1 day). The JWT payload carries the user id; on every request the user is re-fetched from the database, so role changes and deletions take effect immediately. Auth is intentionally simple (no refresh tokens) per the assignment's "not production-grade" note.
- **Admin can create bookings:** yes. The assignment leaves this open; we allow it since admins are also room users. This is documented in the Swagger summary as well.
- **Back-to-back bookings are allowed.** Bookings are treated as half-open intervals `[startTime, endTime)`. Two bookings conflict iff `existing.startTime < new.endTime AND existing.endTime > new.startTime`. This correctly rejects identical ranges, partial overlaps, and containment, while allowing a booking to start exactly when another ends.
- **Timezone / time format:** the API accepts and returns ISO 8601 timestamps. All values are stored and compared as UTC (`timestamptz` in Postgres). Clients are responsible for displaying in local time.
- **Deleting a user deletes all of their bookings** (`onDelete: Cascade` in the Prisma schema). The delete response states this explicitly. Admins cannot delete their own account or change their own role, so the system can never lock itself out.
- **Concurrency:** the overlap check and insert run inside a single database transaction, so two simultaneous requests cannot both book the same slot.
- **Error responses:** standard NestJS error shape (`{ statusCode, message, error }`) — `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `409` overlap/duplicate conflicts.

## Schema

```prisma
model User {
  id       Int       @id @default(autoincrement())
  name     String    @unique
  password String
  role     Roles     @default(USER)   // ADMIN | OWNER | USER
  bookings Booking[]
}

model Booking {
  id        Int      @id @default(autoincrement())
  userId    Int
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  startTime DateTime
  endTime   DateTime
  createdAt DateTime @default(now())
}
```

Note: `prisma migrate dev` is flaky against the local WASM `prisma dev` server (P1017), so local setup uses `prisma db push`. Against a regular hosted Postgres (Render/Railway/Neon), `npx prisma migrate dev` works normally if you prefer migration history.

## Tests

```bash
yarn test        # unit tests
yarn lint
```
