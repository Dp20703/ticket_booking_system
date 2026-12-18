import { Link } from "react-router-dom";

import type { TicketEvent } from "../types";
import { formatCurrency, formatDate } from "../utils/format";

export default function EventCard({ event }: { event: TicketEvent }) {
  const soldOut = event.seatsAvailable === 0;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <span className="mb-2 w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
        {event.category}
      </span>

      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {event.name}
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {event.venue}
      </p>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">Date</dt>
          <dd className="text-right font-medium text-slate-800 dark:text-slate-200">
            {formatDate(event.dateTime)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">Ticket price</dt>
          <dd className="font-medium text-slate-800 dark:text-slate-200">
            {formatCurrency(event.price)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500 dark:text-slate-400">
            Available tickets
          </dt>
          <dd
            className={`font-medium ${
              soldOut
                ? "text-red-600 dark:text-red-400"
                : "text-slate-800 dark:text-slate-200"
            }`}
          >
            {soldOut ? "Sold out" : event.seatsAvailable}
          </dd>
        </div>
      </dl>

      {soldOut ? (
        <button
          disabled
          className="mt-5 min-h-11 cursor-not-allowed rounded-lg bg-slate-200 px-4 py-2.5 font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-500"
        >
          Sold Out
        </button>
      ) : (
        <Link
          to={`/events/${event._id}/book`}
          className="mt-5 flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Book Ticket
        </Link>
      )}
    </div>
  );
}
