import { randomUUID } from "crypto";
import Event from "../models/event.model";
import Booking from "../models/booking.model";

const generateBookingId = () =>
  `BK-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;

class BookingService {
  async createBooking(eventId: string, quantity: number) {
    // Atomic check + reserve: the filter and the decrement happen in one
    // database operation, so two parallel requests can never both take the
    // last seats (no read-then-write race).
    const event = await Event.findOneAndUpdate(
      { _id: eventId, seatsAvailable: { $gte: quantity } },
      { $inc: { seatsAvailable: -quantity } },
      { new: true },
    );

    if (!event) {
      const exists = await Event.exists({ _id: eventId });
      throw new Error(exists ? "INSUFFICIENT_SEATS" : "EVENT_NOT_FOUND");
    }

    try {
      const booking = await Booking.create({
        bookingId: generateBookingId(),
        event: event._id,
        quantity,
        totalAmount: event.price * quantity, // always computed on the server
        paymentStatus: "PENDING",
      });

      return booking.populate("event", "name dateTime");
    } catch (error) {
      // Booking could not be saved, so give the reserved seats back.
      await Event.updateOne(
        { _id: event._id },
        { $inc: { seatsAvailable: quantity } },
      );
      throw error;
    }
  }

  async getBooking(id: string) {
    return Booking.findOne({ bookingId: id }).populate(
      "event",
      "name dateTime",
    );
  }
}

export default new BookingService();
