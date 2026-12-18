import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";

import { fetchBooking, sendPaymentWebhook } from "../api/bookings";
import { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import BookingDetails from "../components/BookingDetails";
import Spinner from "../components/Spinner";
import type { Booking, WebhookStatus } from "../types";

export default function PaymentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    fetchBooking(id)
      .then((data) => !cancelled && setBooking(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handlePayment = async (status: WebhookStatus) => {
    if (!booking) return;

    setProcessing(true);
    setError("");

    try {
      await sendPaymentWebhook(booking.bookingId, status);
      navigate(`/booking/${booking.bookingId}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setProcessing(false);
    }
  };

  if (loading) return <Spinner label="Loading booking..." />;

  if (!booking) {
    return (
      <div className="space-y-4">
        <Alert type="error">{error || "Booking not found"}</Alert>
        <Link
          to="/"
          className="text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Back to events
        </Link>
      </div>
    );
  }

  // Payment already handled, so show the final result instead.
  if (booking.paymentStatus !== "PENDING") {
    return <Navigate to={`/booking/${booking.bookingId}`} replace />;
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
        Complete Payment
      </h1>

      <Alert type="info">
        Your tickets are held while payment is pending. This is a simulation:
        choose an outcome to send the payment gateway callback.
      </Alert>

      <BookingDetails booking={booking} />

      {error && <Alert type="error">{error}</Alert>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          onClick={() => handlePayment("SUCCESS")}
          disabled={processing}
          className="min-h-12 rounded-lg bg-green-600 px-4 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Simulate Payment Success
        </button>
        <button
          onClick={() => handlePayment("FAILED")}
          disabled={processing}
          className="min-h-12 rounded-lg bg-red-600 px-4 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Simulate Payment Failure
        </button>
      </div>
    </div>
  );
}
