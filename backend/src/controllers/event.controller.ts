import { Request, Response } from "express";
import mongoose from "mongoose";

import eventService from "../services/event.service";

const validateEventData = (data: any, isUpdate = false) => {
  const requiredFields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "price",
    "seatsAvailable",
  ];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  const fields = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "price",
    "seatsAvailable",
  ];

  if (Object.keys(data).length === 0) {
    return false;
  }

  if (Object.keys(data).some((key) => !fields.includes(key))) {
    return false;
  }

  if (!isUpdate && requiredFields.some((key) => data[key] === undefined)) {
    return false;
  }

  for (const key of ["eventCode", "name", "venue", "category"]) {
    if (
      data[key] !== undefined &&
      (typeof data[key] !== "string" || !data[key].trim())
    ) {
      return false;
    }
  }

  if (data.dateTime !== undefined) {
    const date = new Date(data.dateTime);

    if (
      (typeof data.dateTime !== "string" && !(data.dateTime instanceof Date)) ||
      Number.isNaN(date.getTime())
    ) {
      return false;
    }
  }

  if (
    data.price !== undefined &&
    (typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0)
  ) {
    return false;
  }

  if (
    data.seatsAvailable !== undefined &&
    (!Number.isInteger(data.seatsAvailable) || data.seatsAvailable < 0)
  ) {
    return false;
  }

  return true;
};

const parseDate = (
  value: string | undefined,
  isEndDate = false,
): Date | null | undefined => {
  if (!value) return undefined;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);

    const normalized = new Date(Date.UTC(year, month - 1, day));

    if (
      normalized.getUTCFullYear() !== year ||
      normalized.getUTCMonth() !== month - 1 ||
      normalized.getUTCDate() !== day
    ) {
      return null;
    }

    if (isEndDate) {
      normalized.setUTCHours(23, 59, 59, 999);
    }

    return normalized;
  }

  return date;
};

const isValidId = (id: string) => mongoose.isValidObjectId(id);

export const createEvent = async (req: Request, res: Response) => {
  try {
    if (!validateEventData(req.body)) {
      return res.status(400).json({
        message: "Invalid or missing event data",
      });
    }

    const event = await eventService.createEvent(req.body);

    return res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid event data",
      });
    }

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getAllEvents = async (_req: Request, res: Response) => {
  try {
    const events = await eventService.getAllEvents();

    return res.status(200).json({
      count: events.length,
      events,
    });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.getEventById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({ event });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.updateEvent(eventId, req.body);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid event data",
      });
    }

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const event = await eventService.deleteEvent(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const addSeats = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !isValidId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const { seats } = req.body;

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !Number.isInteger(seats) ||
      seats <= 0 ||
      Object.keys(req.body).length !== 1
    ) {
      return res.status(400).json({
        message: "Seats must be a positive integer",
      });
    }

    const event = await eventService.addSeats(eventId, seats);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({
      message: "Seats added successfully",
      event,
    });
  } catch (error) {
    console.error("Add seats error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const searchEvents = async (req: Request, res: Response) => {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
      req.query;

    // Validate string filters.
    const stringFilters = [name, venue, category, startDate, endDate];

    if (
      stringFilters.some(
        (value) => value !== undefined && typeof value !== "string",
      )
    ) {
      return res.status(400).json({
        message: "Invalid search parameters",
      });
    }

    // Parse dates.
    const parsedStartDate = parseDate(startDate as string | undefined);
    const parsedEndDate = parseDate(endDate as string | undefined, true);

    if (parsedStartDate === null || parsedEndDate === null) {
      return res.status(400).json({
        message: "Invalid date range",
      });
    }

    // Parse prices.
    const parsePrice = (value: string | undefined) => {
      if (value === undefined) return undefined;

      if (value.trim() === "") return null;

      const number = Number(value);

      if (!Number.isFinite(number) || number < 0) {
        return null;
      }

      return number;
    };

    const parsedMinPrice = parsePrice(minPrice as string | undefined);
    const parsedMaxPrice = parsePrice(maxPrice as string | undefined);

    if (
      parsedMinPrice === null ||
      parsedMaxPrice === null ||
      (parsedMinPrice !== undefined &&
        parsedMaxPrice !== undefined &&
        parsedMinPrice > parsedMaxPrice)
    ) {
      return res.status(400).json({
        message: "Invalid price range",
      });
    }

    // Validate date range.
    if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
      return res.status(400).json({
        message: "Start date cannot be after end date",
      });
    }

    // Search events.
    const events = await eventService.searchEvents({
      name: name as string | undefined,
      venue: venue as string | undefined,
      category: category as string | undefined,
      startDate: parsedStartDate || undefined,
      endDate: parsedEndDate || undefined,
      minPrice: parsedMinPrice === null ? undefined : parsedMinPrice,
      maxPrice: parsedMaxPrice === null ? undefined : parsedMaxPrice,
    });

    return res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Search events error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
