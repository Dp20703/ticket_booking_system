# Event Ticket Booking & Payment Management – Backend

Node.js + Express + TypeScript + MongoDB (Mongoose).

## Setup

```bash
npm install
cp .env.example .env     # set MONGODB_URI (local or Atlas)
npm run seed             # resets and seeds sample events
npm run dev              # http://localhost:5000
```

Production build: `npm run build && npm start`

## Models

**Event** – `eventCode`, `name`, `venue`, `category`, `dateTime`, `price`, `seatsAvailable`

**Booking** – `bookingId` (unique, e.g. `BK-3F9A1C7D2B40`), `event` (ref), `quantity`, `totalAmount`, `paymentStatus` (`PENDING | CONFIRMED | FAILED`)

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List events |
| GET | `/api/events/:id` | Single event |
| POST | `/api/bookings` | Body `{ "eventId": "...", "quantity": 2 }` → creates a PENDING booking |
| POST | `/api/payments/webhook` | Body `{ "bookingId": "BK-...", "status": "SUCCESS" or "FAILED" }` |
| GET | `/api/bookings/:id` | `:id` is the `bookingId`; returns booking ID, event name, tickets, total amount, payment status |

## Business logic

- **Validation:** `quantity` must be a whole number greater than zero; the event must exist.
- **No overbooking:** seats are checked and reserved in one atomic update
  (`findOneAndUpdate({ _id, seatsAvailable: { $gte: qty } }, { $inc: { seatsAvailable: -qty } })`).
  Parallel requests cannot both take the last seats.
- **Seat holding:** a PENDING booking holds its seats. If the payment fails, the seats are returned.
- **Total amount** is calculated on the server (`price × quantity`), never taken from the client.
- **Payment webhook:** only a `PENDING` booking can change state
  (`findOneAndUpdate({ bookingId, paymentStatus: "PENDING" }, ...)`).
  `SUCCESS` → `CONFIRMED`, `FAILED` → `FAILED` (+ seats released).
- **Duplicate callbacks:** a repeated webhook finds no PENDING booking, so it changes nothing
  (returns 200 "already processed"). Seats are released only once.
- A booking is only ever `CONFIRMED` by a successful payment callback; final states never change again.
