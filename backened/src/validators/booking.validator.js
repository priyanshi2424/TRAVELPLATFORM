
import { z } from "zod";

// Validate real calendar dates in YYYY-MM-DD format.
const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
};

const dateSchema = z.string().refine(
    isValidDate,
    "Date must be a valid calendar date in YYYY-MM-DD format."
);

const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid ID format."
);

export const createBookingSchema = z.object({
    accommodationId: objectIdSchema,

    roomId: objectIdSchema,

    checkIn: dateSchema,

    checkOut: dateSchema,

    numberOfUnits: z.number()
        .int("Number of rooms must be a whole number.")
        .min(1, "At least one room must be booked.")
        .max(100, "Cannot book more than 100 rooms at once."),

    guests: z.number()
        .int("Guest count must be a whole number.")
        .min(1, "At least one guest is required.")
        .max(100, "Guests cannot exceed 100."),

    specialRequest: z.string()
        .trim()
        .max(1000, "Special request cannot exceed 1000 characters.")
        .optional()
        .default("")
})
.strict()
.refine(
    (data) => data.checkOut > data.checkIn,
    {
        message: "Check-out must be later than check-in.",
        path: ["checkOut"]
    }
);

export const bookingIdParamSchema = z.object({
    bookingId: objectIdSchema
}).strict();

export const cancelBookingSchema = z.object({
    reason: z.string()
        .trim()
        .max(500, "Cancellation reason cannot exceed 500 characters.")
        .optional()
        .default("")
}).strict();
