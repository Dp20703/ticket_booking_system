import { Request, Response } from "express";
import mongoose from "mongoose";
import bookingService from "../services/booking.service";

const isValidId = (id: string) => mongoose.isValidObjectId(id);

export const formatBooking = (booking: any) => {
  const event = booking.event && booking.event.name ? booking.event : null;

  return {
    bookingId: booking.bookingId,
    eventName: event ? event.name : null,
    eventDate: event ? event.dateTime : null,
    tickets: booking.quantity,
    totalAmount: booking.totalAmount,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt,
  };
};

export const createBooking = async (req: Request, res: Response) => {
  try {
    const { eventId, quantity } = req.body ?? {};

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({ message: "Valid event ID is required" });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "Quantity must be a whole number greater than zero" });
    }

    const booking = await bookingService.createBooking(eventId, quantity);

    return res.status(201).json({
      message: "Booking created. Payment is pending.",
      booking: formatBooking(booking),
    });
  } catch (error: any) {
    if (error.message === "EVENT_NOT_FOUND") {
      return res.status(404).json({ message: "Event not found" });
    }

    if (error.message === "INSUFFICIENT_SEATS") {
      return res.status(409).json({ message: "Not enough tickets available" });
    }

    console.error("Create booking error:", error);

    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await bookingService.getBooking(id.trim());

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    return res.status(200).json({ booking: formatBooking(booking) });
  } catch (error) {
    console.error("Get booking error:", error);

    return res.status(500).json({ message: "Something went wrong" });
  }
};
