import mongoose, { Document, Schema } from "mongoose";

export interface IEvent extends Document {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    eventCode: {
      type: String,
      required: [true, "Event code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
    },

    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["concert", "conference", "sports", "theatre"],
      lowercase: true,
      trim: true,
    },

    dateTime: {
      type: Date,
      required: [true, "Event date and time are required"],
    },

    price: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0, "Price cannot be negative"],
    },

    seatsAvailable: {
      type: Number,
      required: [true, "Available seats are required"],
      min: [0, "Seats cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Available seats must be an integer",
      },
    },
  },
  {
    timestamps: true,
  },
);

const Event = mongoose.model<IEvent>("Event", EventSchema);

export default Event;
