

import { z } from "zod";

const objectIdSchema = z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID.");

export const imageSchema = z.object({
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
        "exterior",
        "living_room",
        "bedroom",
        "bathroom",
        "kitchen",
        "dining_area",
        "amenities",
        "view",
        "other"
    ]).optional().default("other"),

    isCover: z.boolean().optional().default(false),

    source: z.enum([
        "cloudinary",
        "external"
    ]).optional().default("cloudinary")
}).strict();

const addressSchema = z.object({
    addressLine1: z.string()
        .trim()
        .min(3)
        .max(200),

    addressLine2: z.string()
        .trim()
        .max(200)
        .optional()
        .default(""),

    city: z.string()
        .trim()
        .min(2)
        .max(100),

    state: z.string()
        .trim()
        .max(100)
        .optional()
        .default(""),

    country: z.string()
        .trim()
        .min(2)
        .max(100),

    postalCode: z.string()
        .trim()
        .max(20)
        .optional()
        .default("")
}).strict();

const locationSchema = z.object({
    type: z.literal("Point"),

    coordinates: z.tuple([
        z.number().finite().min(-180).max(180),
        z.number().finite().min(-90).max(90)
    ])
}).strict();

const houseRulesSchema = z.object({
    smokingAllowed: z.boolean().optional().default(false),
    petsAllowed: z.boolean().optional().default(false),
    partiesAllowed: z.boolean().optional().default(false),
    childrenAllowed: z.boolean().optional().default(true),

    additionalRules: z.array(
        z.string().trim().min(2).max(300)
    ).max(30).optional().default([])
}).strict();

const commonFields = {
    name: z.string()
        .trim()
        .min(3)
        .max(150),

    slug: z.string()
        .trim()
        .toLowerCase()
        .min(3)
        .max(180)
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Slug must contain lowercase letters, numbers and hyphens only."
        ),

    propertyType: z.enum([
        "apartment",
        "house",
        "villa",
        "hotel",
        "hostel",
        "resort",
        "guesthouse",
        "cottage",
        "cabin",
        "farmhouse",
        "other"
    ]),

    listingType: z.enum([
        "entire_place",
        "private_room",
        "shared_room"
    ]),

    summary: z.string()
        .trim()
        .min(20)
        .max(300),

    description: z.string()
        .trim()
        .min(50)
        .max(5000),

    guestCapacity: z.number()
        .int()
        .min(1)
        .max(100),

    destination: objectIdSchema.nullable().optional(),

    address: addressSchema,

    location: locationSchema.optional(),

    amenities: z.array(
        z.string().trim().min(2).max(100)
    ).max(100),

    accessibilityFeatures: z.array(
        z.string().trim().min(2).max(100)
    ).max(50),

    houseRules: houseRulesSchema,

    checkIn: z.string()
        .trim()
        .max(100),

    checkOut: z.string()
        .trim()
        .max(100)
};

export const createAccommodationSchema = z.object({
    ...commonFields,

    amenities: commonFields.amenities.optional().default([]),

    accessibilityFeatures:
        commonFields.accessibilityFeatures.optional().default([]),

    houseRules: houseRulesSchema.optional().default({
        smokingAllowed: false,
        petsAllowed: false,
        partiesAllowed: false,
        childrenAllowed: true,
        additionalRules: []
    }),

    checkIn: commonFields.checkIn.optional().default(""),

    checkOut: commonFields.checkOut.optional().default("")
}).strict();

export const updateAccommodationSchema = z.object({
    name: commonFields.name.optional(),
    slug: commonFields.slug.optional(),
    propertyType: commonFields.propertyType.optional(),
    listingType: commonFields.listingType.optional(),
    summary: commonFields.summary.optional(),
    description: commonFields.description.optional(),
    guestCapacity: commonFields.guestCapacity.optional(),
    destination: commonFields.destination,
    address: commonFields.address.optional(),
    location: commonFields.location,
    amenities: commonFields.amenities.optional(),
    accessibilityFeatures:
        commonFields.accessibilityFeatures.optional(),
    houseRules: houseRulesSchema.optional(),
    checkIn: commonFields.checkIn.optional(),
    checkOut: commonFields.checkOut.optional()
}).strict()
.refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided."
    }
);

export const myAccommodationsQuerySchema = z.object({
    page: z.string()
        .regex(/^[1-9]\d*$/, "Page must be a positive integer.")
        .refine(
            (value) => Number.isSafeInteger(Number(value)),
            "Page value is too large."
        )
        .optional()
        .default("1"),

    limit: z.string()
        .regex(/^[1-9]\d*$/, "Limit must be a positive integer.")
        .optional()
        .default("10")
        .refine(
            (value) => Number(value) <= 50,
            "Limit cannot exceed 50."
        )
}).strict();

export const pendingAccommodationsQuerySchema = z.object({
    page: z.string()
        .regex(/^[1-9]\d*$/, "Page must be a positive integer.")
        .refine(
            (value) => Number.isSafeInteger(Number(value)),
            "Page value is too large."
        )
        .optional()
        .default("1"),

    limit: z.string()
        .regex(/^[1-9]\d*$/, "Limit must be a positive integer.")
        .optional()
        .default("10")
        .refine(
            (value) => Number(value) <= 50,
            "Limit cannot exceed 50."
        )
}).strict();

export const rejectAccommodationSchema = z.object({
    reason: z.string().trim().min(10).max(1000)
}).strict();
