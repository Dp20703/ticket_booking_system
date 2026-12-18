import dotenv from "dotenv";
import mongoose from "mongoose";

import Booking from "../models/booking.model";
import Event from "../models/event.model";

dotenv.config();

const events = [
  {
    eventCode: "CONC-001",
    name: "Arijit Singh Live",
    venue: "EKA Arena, Ahmedabad",
    category: "concert",
    dateTime: new Date("2027-01-24T19:00:00+05:30"),
    price: 1500,
    seatsAvailable: 50,
  },
  {
    eventCode: "CONF-001",
    name: "Gujarat Tech Summit",
    venue: "Gujarat University Convention Centre",
    category: "conference",
    dateTime: new Date("2027-02-05T10:00:00+05:30"),
    price: 500,
    seatsAvailable: 100,
  },
  {
    eventCode: "SPRT-001",
    name: "Premier Cricket Night",
    venue: "Narendra Modi Stadium",
    category: "sports",
    dateTime: new Date("2027-02-20T18:30:00+05:30"),
    price: 800,
    seatsAvailable: 5,
  },
  {
    eventCode: "THEA-001",
    name: "Mughal-E-Azam The Musical",
    venue: "Town Hall, Ahmedabad",
    category: "theatre",
    dateTime: new Date("2027-03-08T20:00:00+05:30"),
    price: 1200,
    seatsAvailable: 30,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    await Booking.deleteMany({});
    await Event.deleteMany({});
    await Event.insertMany(events);

    console.log(`Seeded ${events.length} events`);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
