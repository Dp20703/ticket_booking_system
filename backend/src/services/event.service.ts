import Event from "../models/event.model";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string | Date;
  price: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

const allowedFields = [
  "eventCode",
  "name",
  "venue",
  "category",
  "dateTime",
  "price",
  "seatsAvailable",
] as const;

const escapeRegex = (value: string) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class EventService {
  async createEvent(data: CreateEventInput) {
    return Event.create(data);
  }

  async getAllEvents() {
    return Event.find().sort({ dateTime: 1 });
  }

  async getEventById(id: string) {
    return Event.findById(id);
  }

  async updateEvent(id: string, data: UpdateEventInput) {
    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    return Event.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async deleteEvent(id: string) {
    return Event.findByIdAndDelete(id);
  }

  async addSeats(id: string, seats: number) {
    return Event.findByIdAndUpdate(
      id,
      {
        $inc: { seatsAvailable: seats },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  }

  async searchEvents(filters: {
    name?: string;
    venue?: string;
    category?: string;
    startDate?: Date;
    endDate?: Date;
    minPrice?: number;
    maxPrice?: number;
  }) {
    const query: Record<string, any> = {};

    // Case-insensitive partial name search
    if (filters.name) {
      query.name = {
        $regex: escapeRegex(filters.name),
        $options: "i",
      };
    }

    if (filters.venue) {
      query.venue = {
        $regex: escapeRegex(filters.venue),
        $options: "i",
      };
    }

    if (filters.category) {
      query.category = {
        $regex: escapeRegex(filters.category),
        $options: "i",
      };
    }

    if (filters.startDate || filters.endDate) {
      query.dateTime = {};

      if (filters.startDate) {
        query.dateTime.$gte = filters.startDate;
      }

      if (filters.endDate) {
        query.dateTime.$lte = filters.endDate;
      }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};

      if (filters.minPrice !== undefined) {
        query.price.$gte = filters.minPrice;
      }

      if (filters.maxPrice !== undefined) {
        query.price.$lte = filters.maxPrice;
      }
    }

    return Event.find(query).sort({ dateTime: 1 });
  }
}

export default new EventService();
