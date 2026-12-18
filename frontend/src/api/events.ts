import type { TicketEvent } from "../types";
import { api } from "./client";

export const fetchEvents = async (): Promise<TicketEvent[]> => {
  const { data } = await api.get("/events");
  return data.events;
};

export const fetchEvent = async (id: string): Promise<TicketEvent> => {
  const { data } = await api.get(`/events/${id}`);
  return data.event;
};
