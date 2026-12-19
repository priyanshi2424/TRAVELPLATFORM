
import { z } from "zod";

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

const isValidMonth = (value) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
        return false;
    }

    return true;
};

const priceSchema = z
    .number()
    .int("Price must be a whole number.")
    .min(1, "Price must be at least ₹1.")
    .max(1000000, "Price cannot exceed ₹10,00,000.");

export const roomCalendarQuerySchema = z
    .object({
        month: z
            .string()
            .refine(isValidMonth, "Month must be in YYYY-MM format.")
    })
    .strict();

export const updateRoomPricingSchema = z
    .object({
        basePrice: priceSchema,
        weekendPrice: priceSchema
    })
    .strict();

export const updateRoomAvailabilitySchema = z
    .object({
        blocked: z.boolean(),
        availableUnits: z
            .number()
            .int("Available units must be a whole number.")
            .min(0, "Available units cannot be negative.")
            .max(10000, "Available units cannot exceed 10,000."),
        customPrice: priceSchema.nullable()
    })
    .strict();

export const roomAvailabilityDateSchema = z
    .string()
    .refine(
        isValidDate,
        "Date must be a valid calendar date in YYYY-MM-DD format."
    );
