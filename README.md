# TicketHub – Event Ticket Booking & Payment Management System

A mini full-stack app where users can view events, reserve tickets and complete a **simulated** payment. The focus is on backend business logic: preventing overbooking, payment status management and idempotent payment callbacks.

**Tech stack:** React + TypeScript (Vite) + Tailwind CSS · Node.js + Express + TypeScript · MongoDB + Mongoose

## Project structure

```
ticket_booking_system/
├── backend/    # Express API (src/models, services, controllers, routes, scripts/seed.ts)
└── frontend/   # React app (src/pages, components, api, hooks)
```

## Setup

**Prerequisites:** Node.js 18+ and a MongoDB database (local or Atlas).

### Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run seed              # resets and seeds sample events
npm run dev               # http://localhost:5000
```

`backend/.env`

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_ticket_booking
CLIENT_URL=http://localhost:5173
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

`frontend/.env`

```
VITE_API_URL=http://localhost:5000/api
```

## Booking flow

1. View events → 2. choose a ticket quantity → 3. **Book Tickets** (booking is created as `PENDING`) → 4. **Simulate payment success or failure** → 5. see the final booking status.

## MongoDB models

**Event**

| Field | Type | Notes |
|---|---|---|
| eventCode | String | unique, uppercase |
| name, venue | String | required |
| category | String | `concert`, `conference`, `sports`, `theatre` |
| dateTime | Date | required |
| price | Number | ≥ 0 |
| seatsAvailable | Number | integer, ≥ 0 (remaining capacity) |

**Booking**

| Field | Type | Notes |
|---|---|---|
| bookingId | String | unique, e.g. `BK-3F9A1C7D2B40` |
| event | ObjectId → Event | required |
| quantity | Number | integer, ≥ 1 |
| totalAmount | Number | calculated on the server |
| paymentStatus | String | `PENDING` (default), `CONFIRMED`, `FAILED` |

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | List all events |
| GET | `/api/events/:id` | Get one event |
| POST | `/api/bookings` | Create a booking (status `PENDING`) |
| POST | `/api/payments/webhook` | Simulated payment gateway callback |
| GET | `/api/bookings/:id` | Get a booking by its `bookingId` |

**Create booking** – `POST /api/bookings`

```json
{ "eventId": "<event _id>", "quantity": 2 }
```

Responses: `201` booking created · `400` invalid event ID or quantity · `404` event not found · `409` not enough tickets.

**Payment webhook** – `POST /api/payments/webhook`

```json
{ "bookingId": "BK-3F9A1C7D2B40", "status": "SUCCESS" }
```

`status` is `SUCCESS` or `FAILED`. Responses: `200` processed (or already processed) · `400` invalid input · `404` booking not found.

**Get booking** – `GET /api/bookings/BK-3F9A1C7D2B40` returns booking ID, event name, number of tickets, total amount and payment status.

## Important business logic

- **Validation:** quantity must be a whole number greater than zero, and the event must exist. The total amount is always calculated on the server (`price × quantity`), never trusted from the client.
- **No overbooking:** seat availability is checked and reduced in a single atomic MongoDB update (`findOneAndUpdate` with `seatsAvailable >= quantity` and `$inc`). Concurrent requests cannot both take the last seats, so availability stays consistent.
- **Seat holding:** a `PENDING` booking holds its tickets. If the booking cannot be saved, the seats are given back immediately.
- **Payment webhook:** only a `PENDING` booking can change state, using another atomic update (`findOneAndUpdate` filtered by `paymentStatus: "PENDING"`). `SUCCESS` → `CONFIRMED`; `FAILED` → `FAILED` and the held seats are released.
- **Duplicate callbacks:** a repeated webhook finds no `PENDING` booking, so it changes nothing and returns "already processed". Seats are released only once, and a confirmed booking can never be changed by a later callback.
- **No confirmation without payment:** a booking becomes `CONFIRMED` only through a successful payment callback; failed or invalid payments never confirm a booking.

## Notes

- Payment is simulated by the frontend calling the webhook endpoint. No real payment gateway is used.
- The status page has a "Send duplicate callback" demo button to show that duplicate webhooks are ignored.
