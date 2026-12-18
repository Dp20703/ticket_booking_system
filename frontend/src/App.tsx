import { Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import BookEventPage from "./pages/BookEventPage";
import BookingStatusPage from "./pages/BookingStatusPage";
import EventsPage from "./pages/EventsPage";
import NotFoundPage from "./pages/NotFoundPage";
import PaymentPage from "./pages/PaymentPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id/book" element={<BookEventPage />} />
        <Route path="/payment/:id" element={<PaymentPage />} />
        <Route path="/booking/:id" element={<BookingStatusPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
