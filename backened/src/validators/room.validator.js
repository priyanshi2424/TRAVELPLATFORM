
import { z } from "zod";

// Bed configuration
const bedSchema = z.object({
    bedType: z.enum([
        "single",
        "double",
        "queen",
        "king",
        "bunk",
        "sofa_bed",
        "other"
    ]),

    quantity: z.number()
        .int()
        .min(1)
        .max(50)
}).strict();

// Room photographs
export const roomImageSchema = z.object({
    url: z.string()
        .trim()
        .url("Image URL must be valid.")
        .max(2048),

    publicId: z.string()
        .trim()
        .max(255)
        .optional()
        .default(""),

    category: z.enum([
        "bedroom",
        "bathroom",
        "view",
        "other"
    ]).optional().default("other"),

    isCover: z.boolean()
        .optional()
        .default(false),

    source: z.enum([
        "cloudinary",
        "external"
    ]).optional().default("cloudinary")
}).strict();

// Common room fields
const commonFields = {
    name: z.string()
        .trim()
        .min(2)
        .max(150),

    roomType: z.enum([
        "standard",
        "deluxe",
        "suite",
        "premium",
        "dormitory",
        "private_room",
        "shared_room",
        "entire_unit",
        "other"
    ]),

    description: z.string()
        .trim()
        .max(2000),

    totalUnits: z.number()
        .int()
        .min(1)
        .max(10000),

    maxGuests: z.number()
        .int()
        .min(1)
        .max(100),

    bedrooms: z.number()
        .int()
        .min(0)
        .max(100),

    beds: z.array(bedSchema)
        .max(50),

    bathrooms: z.number()
        .min(0)
        .max(100),

    amenities: z.array(
        z.string()
            .trim()
            .min(2)
            .max(100)
    ).max(100)
};

// Create room
export const createRoomSchema = z.object({
    name: commonFields.name,
    roomType: commonFields.roomType,

    description: commonFields.description
        .optional()
        .default(""),

    totalUnits: commonFields.totalUnits,
    maxGuests: commonFields.maxGuests,
    bedrooms: commonFields.bedrooms,
    beds: commonFields.beds
        .optional()
        .default([]),

    bathrooms: commonFields.bathrooms,

    amenities: commonFields.amenities
        .optional()
        .default([])
}).strict();

// Update room
export const updateRoomSchema = z.object({
    name: commonFields.name.optional(),
    roomType: commonFields.roomType.optional(),
    description: commonFields.description.optional(),
    totalUnits: commonFields.totalUnits.optional(),
    maxGuests: commonFields.maxGuests.optional(),
    bedrooms: commonFields.bedrooms.optional(),
    beds: commonFields.beds.optional(),
    bathrooms: commonFields.bathrooms.optional(),
    amenities: commonFields.amenities.optional()
}).strict()
.refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided."
    }
);

// Host's room listing pagination
export const myRoomsQuerySchema = z.object({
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
        )
}).strict();

// Update room image category
export const updateRoomImageCategorySchema = z.object({
    category: z.enum([
        "bedroom",
        "bathroom",
        "view",
        "other"
    ])
}).strict();
// Update room status
export const updateRoomStatusSchema = z.object({
    status: z.enum([
        "active",
        "inactive"
    ])
}).strict();
