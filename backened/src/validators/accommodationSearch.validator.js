
import { z } from "zod";

// Validate a real calendar date in YYYY-MM-DD format.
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

// Public accommodation search filters
export const accommodationSearchQuerySchema = z.object({
    page: z.string()
        .regex(
            /^[1-9]\d*$/,
            "Page must be a positive integer."
        )
        .refine(
            (value) => Number.isSafeInteger(Number(value)),
            "Page value is too large."
        )
        .optional()
        .default("1"),

    limit: z.string()
        .regex(
            /^[1-9]\d*$/,
            "Limit must be a positive integer."
        )
        .optional()
        .default("10")
        .refine(
            (value) => Number(value) <= 50,
            "Limit cannot exceed 50."
        ),

    destination: z.string()
        .trim()
        .min(1)
        .max(100)
        .optional(),

    propertyType: z.string()
        .trim()
        .max(200)
        .optional(),

    guests: z.string()
        .regex(
            /^[1-9]\d*$/,
            "Guests must be a positive integer."
        )
        .refine(
            (value) => Number(value) <= 100,
            "Guests cannot exceed 100."
        )
        .optional(),

    checkIn: dateSchema.optional(),

    checkOut: dateSchema.optional(),

    minPrice: z.string()
        .regex(
            /^\d+$/,
            "Minimum price must be a valid number."
        )
        .refine(
            (value) => Number(value) <= 1000000,
            "Minimum price cannot exceed 1000000."
        )
        .optional(),

    maxPrice: z.string()
        .regex(
            /^\d+$/,
            "Maximum price must be a valid number."
        )
        .refine(
            (value) => Number(value) <= 1000000,
            "Maximum price cannot exceed 1000000."
        )
        .optional(),

    amenities: z.string()
        .trim()
        .max(1000)
        .optional(),

    sortBy: z.enum([
        "recommended",
        "price_low",
        "price_high"
    ])
        .optional()
        .default("recommended")
})
.strict()
.refine(
    (data) => {
        if (
            data.minPrice !== undefined &&
            data.maxPrice !== undefined
        ) {
            return Number(data.minPrice) <= Number(data.maxPrice);
        }

        return true;
    },
    {
        message: "Minimum price cannot exceed maximum price.",
        path: ["minPrice"]
    }
)
.refine(
    (data) => {
        return (
            (data.checkIn === undefined && data.checkOut === undefined) ||
            (data.checkIn !== undefined && data.checkOut !== undefined)
        );
    },
    {
        message: "Both check-in and check-out dates are required.",
        path: ["checkOut"]
    }
)
.refine(
    (data) => {
        if (!data.checkIn || !data.checkOut) {
            return true;
        }

        return data.checkOut > data.checkIn;
    },
    {
        message: "Check-out must be later than check-in.",
        path: ["checkOut"]
    }
);
