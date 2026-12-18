import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { fetchBooking, sendPaymentWebhook } from "../api/bookings";
import { getErrorMessage } from "../api/client";
import Alert from "../components/Alert";
import BookingDetails from "../components/BookingDetails";
import Spinner from "../components/Spinner";
import type { Booking } from "../types";

export default function BookingStatusPage() {
  const { id } = useParams<{ id: string }>();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [replayMessage, setReplayMessage] = useState("");
  const [replaying, setReplaying] = useState(false);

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

  // Demo helper: re-sends the same callback to show duplicates are ignored.
  const replayWebhook = async () => {
    if (!booking || booking.paymentStatus === "PENDING") return;

    setReplaying(true);
    setReplayMessage("");
    setError("");

    try {
      const result = await sendPaymentWebhook(
        booking.bookingId,
        booking.paymentStatus === "CONFIRMED" ? "SUCCESS" : "FAILED",
      );
      setReplayMessage(result.message);
      setBooking(await fetchBooking(booking.bookingId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setReplaying(false);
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

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
        Booking Status
      </h1>

      {booking.paymentStatus === "CONFIRMED" && (
        <Alert type="success">
          Payment successful. Your booking is confirmed!
        </Alert>
      )}
      {booking.paymentStatus === "FAILED" && (
        <Alert type="error">
          Payment failed. Your booking was not confirmed and the tickets have
          been released.
        </Alert>
      )}
      {booking.paymentStatus === "PENDING" && (
        <Alert type="info">Payment is still pending.</Alert>
      )}

      <BookingDetails booking={booking} />

      {error && <Alert type="error">{error}</Alert>}
      {replayMessage && <Alert type="info">{replayMessage}</Alert>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Back to events
        </Link>

        {booking.paymentStatus === "PENDING" ? (
          <Link
            to={`/payment/${booking.bookingId}`}
            className="flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Go to payment
          </Link>
        ) : (
          <button
            onClick={replayWebhook}
            disabled={replaying}
            className="min-h-11 rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {replaying ? "Sending..." : "Send duplicate callback (demo)"}
          </button>
        )}
      </div>
    </div>
  );
}
