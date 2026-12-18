import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import morgan from "morgan";

import bookingRoutes from "./routes/booking.routes";
import eventRoutes from "./routes/event.routes";
import paymentRoutes from "./routes/payment.routes";

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running",
  });
});

app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Handles malformed JSON bodies and any other unexpected error.
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  console.error(err);
  return res.status(500).json({ message: "Something went wrong" });
});

export default app;
