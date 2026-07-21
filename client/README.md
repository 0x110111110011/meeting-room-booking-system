# Meeting Room Booking System — Frontend

Next.js (App Router) + Tailwind CSS client for the booking API in `../server`.

## Running locally

```bash
cd client
bun install          # or: npm install

cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at the API (default http://localhost:4000)

bun run dev          # http://localhost:3000
# production: bun run build && bun run start
```

Make sure the backend is running first (see `../server/README.md`).

## Pages

| Route       | Access       | What it does |
|-------------|--------------|--------------|
| `/login`    | public       | Log in by name + password; one-click demo account buttons |
| `/`         | any role     | All bookings, create-booking form, delete buttons shown only where the role allows |
| `/insights` | OWNER, ADMIN | Usage summary (bookings + minutes per user) and bookings grouped by user |
| `/users`    | ADMIN        | Create users, change roles inline, delete users (cascades to their bookings) |

## How it works

- **Auth:** the JWT from `POST /auth/login` is kept in `localStorage`; every request sends it as a `Bearer` header. On load the app calls `/auth/me` to restore the session. Logout just drops the token.
- **Role display:** the logged-in user's name and a colored role badge are always visible in the header; nav links to Insights/Users only appear for roles that can use them. The server still enforces every permission — the UI hiding is convenience only.
- **Errors:** API validation, overlap conflicts (409), and permission errors (403) are shown in red banners verbatim from the server response.
- **Times:** the booking form uses `datetime-local` inputs in your local timezone and converts to UTC ISO 8601 before sending; lists render times back in your local timezone.

## Demo accounts

`admin/admin123` (ADMIN), `owner/owner123` (OWNER), `alice/alice123`, `bob/bob12345` (USER).
