import { Link, Outlet } from "react-router-dom";

import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              TicketHub
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 dark:text-slate-400 md:inline">
              Event Ticket Booking Demo
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="px-4 py-5 text-center text-xs text-slate-400 dark:text-slate-500">
        Payments are simulated. No real transactions.
      </footer>
    </div>
  );
}
