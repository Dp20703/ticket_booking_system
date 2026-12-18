import Event from "../models/event.model";
import Booking from "../models/booking.model";

export type WebhookStatus = "SUCCESS" | "FAILED";

class PaymentService {
  async processWebhook(bookingId: string, status: WebhookStatus) {
    const newStatus = status === "SUCCESS" ? "CONFIRMED" : "FAILED";

    // Guarded transition: only a PENDING booking can change state, and the
    // check + update is a single atomic operation. If the same webhook is
    // sent twice (or two arrive at once) exactly one request matches here.
    const booking = await Booking.findOneAndUpdate(
      { bookingId, paymentStatus: "PENDING" },
      { $set: { paymentStatus: newStatus } },
      { new: true },
    );

    if (!booking) {
      const existing = await Booking.findOne({ bookingId });

      if (!existing) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      // Duplicate / late callback: nothing is changed.
      return { booking: existing, processed: false };
    }

    // Failed payment: release the held seats. Only the single request that
    // won the transition above reaches this line, so seats are released once.
    if (newStatus === "FAILED") {
      await Event.updateOne(
        { _id: booking.event },
        { $inc: { seatsAvailable: booking.quantity } },
      );
    }

    return { booking, processed: true };
  }
}

export default new PaymentService();
