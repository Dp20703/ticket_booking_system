export interface TicketEvent {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export type PaymentStatus = "PENDING" | "CONFIRMED" | "FAILED";

export interface Booking {
  bookingId: string;
  eventName: string | null;
  eventDate: string | null;
  tickets: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export type WebhookStatus = "SUCCESS" | "FAILED";

export interface WebhookResponse {
  message: string;
  bookingId: string;
  paymentStatus: PaymentStatus;
}
