import { Request, Response } from "express";
import paymentService, { WebhookStatus } from "../services/payment.service";

export const paymentWebhook = async (req: Request, res: Response) => {
  try {
    const { bookingId, status } = req.body ?? {};

    if (typeof bookingId !== "string" || !bookingId.trim()) {
      return res.status(400).json({ message: "Booking ID is required" });
    }

    const normalizedStatus =
      typeof status === "string" ? status.trim().toUpperCase() : "";

    if (normalizedStatus !== "SUCCESS" && normalizedStatus !== "FAILED") {
      return res
        .status(400)
        .json({ message: "Status must be SUCCESS or FAILED" });
    }

    const { booking, processed } = await paymentService.processWebhook(
      bookingId.trim(),
      normalizedStatus as WebhookStatus,
    );

    if (!processed) {
      return res.status(200).json({
        message: "Webhook already processed. No changes made.",
        bookingId: booking.bookingId,
        paymentStatus: booking.paymentStatus,
      });
    }

    return res.status(200).json({
      message: "Webhook processed",
      bookingId: booking.bookingId,
      paymentStatus: booking.paymentStatus,
    });
  } catch (error: any) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({ message: "Booking not found" });
    }

    console.error("Payment webhook error:", error);

    return res.status(500).json({ message: "Something went wrong" });
  }
};
