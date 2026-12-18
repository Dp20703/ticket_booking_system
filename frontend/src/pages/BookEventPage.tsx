import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { createBooking } from "../api/bookings";
import { getErrorMessage } from "../api/client";
import { fetchEvent } from "../api/events";
import Alert from "../components/Alert";
import QuantitySelector from "../components/QuantitySelector";
import Spinner from "../components/Spinner";
import type { TicketEvent } from "../types";
import { formatCurrency, formatDate } from "../utils/format";

export default function BookEventPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<TicketEvent | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadEvent = async (eventId: string) => {
    const data = await fetchEvent(eventId);
    setEvent(data);
    setQuantity((q) =>
      Math.min(Math.max(q, 1), Math.max(data.seatsAvailable, 1)),
    );
  };

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    fetchEvent(id)
      .then((data) => !cancelled && setEvent(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleBook = async () => {
    if (!event) return;

    setSubmitting(true);
    setError("");

    try {
      const booking = await createBooking(event._id, quantity);
      navigate(`/payment/${booking.bookingId}`);
    } catch (err) {
      setError(getErrorMessage(err));
      // Seats may have changed (another booking), so refresh the count.
      try {
        await loadEvent(event._id);
      } catch {
        /* keep the original error message */
      }
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading event..." />;

  if (!event) {
    return (
      <div className="space-y-4">
        <Alert type="error">{error || "Event not found"}</Alert>
        <Link
          to="/"
          className="text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Back to events
        </Link>
      </div>
    );
  }

  const soldOut = event.seatsAvailable === 0;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Link
        to="/"
        className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
      >
        &larr; Back to events
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {event.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {event.venue}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {formatDate(event.dateTime)}
        </p>

        <div className="mt-5 flex justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            Ticket price
          </span>
          <span className="font-medium">{formatCurrency(event.price)}</span>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            Available tickets
          </span>
          <span className="font-medium">{event.seatsAvailable}</span>
        </div>

        <hr className="my-5 border-slate-100 dark:border-slate-800" />

        {soldOut ? (
          <Alert type="error">This event is sold out.</Alert>
        ) : (
          <>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Select quantity
            </p>
            <QuantitySelector
              value={quantity}
              max={event.seatsAvailable}
              disabled={submitting}
              onChange={setQuantity}
            />

            <div className="mt-5 flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(event.price * quantity)}</span>
            </div>

            {error && (
              <div className="mt-4">
                <Alert type="error">{error}</Alert>
              </div>
            )}

            <button
              onClick={handleBook}
              disabled={submitting}
              className="mt-5 w-full min-h-12 rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {submitting ? "Booking..." : "Book Tickets"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
