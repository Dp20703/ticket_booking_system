import { useEffect, useState } from "react";

import { getErrorMessage } from "../api/client";
import { fetchEvents } from "../api/events";
import Alert from "../components/Alert";
import EventCard from "../components/EventCard";
import Spinner from "../components/Spinner";
import type { TicketEvent } from "../types";

export default function EventsPage() {
  const [events, setEvents] = useState<TicketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchEvents()
      .then((data) => !cancelled && setEvents(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
        Upcoming Events
      </h1>

      <p className="mb-6 text-slate-500 dark:text-slate-400">
        Pick an event and book your tickets.
      </p>

      {loading && <Spinner label="Loading events..." />}
      {error && <Alert type="error">{error}</Alert>}

      {!loading && !error && events.length === 0 && (
        <Alert>No events available. Run the seed script on the backend.</Alert>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}
