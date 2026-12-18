import type { Booking, WebhookResponse, WebhookStatus } from "../types";
import { api } from "./client";

export const createBooking = async (
  eventId: string,
  quantity: number,
): Promise<Booking> => {
  const { data } = await api.post("/bookings", { eventId, quantity });
  return data.booking;
};

export const fetchBooking = async (bookingId: string): Promise<Booking> => {
  const { data } = await api.get(`/bookings/${bookingId}`);
  return data.booking;
};

// Simulates the callback a real payment gateway would send to our server.
export const sendPaymentWebhook = async (
  bookingId: string,
  status: WebhookStatus,
): Promise<WebhookResponse> => {
  const { data } = await api.post("/payments/webhook", { bookingId, status });
  return data;
};
