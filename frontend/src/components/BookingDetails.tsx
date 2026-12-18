import type { ReactNode } from "react";

import type { Booking } from "../types";
import { formatCurrency } from "../utils/format";
import StatusBadge from "./StatusBadge";

export default function BookingDetails({ booking }: { booking: Booking }) {
  const rows: [string, ReactNode][] = [
    [
      "Booking ID",
      <span className="break-all font-mono">{booking.bookingId}</span>,
    ],
    ["Event", booking.eventName ?? "-"],
    ["Number of tickets", booking.tickets],
    ["Total amount", formatCurrency(booking.totalAmount)],
    ["Payment status", <StatusBadge status={booking.paymentStatus} />],
  ];

  return (
    <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
        >
          <dt className="text-sm text-slate-500 dark:text-slate-400">
            {label}
          </dt>
          <dd className="text-sm font-medium text-slate-900 dark:text-slate-100 sm:text-right">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
