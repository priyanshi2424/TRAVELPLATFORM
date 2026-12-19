
import { z } from "zod";


const imageSchema = z.object({
    url: z.string()
        .trim()
        .url("Image URL must be valid.")
        .max(2048),

    publicId: z.string()
        .trim()
        .max(255)
        .optional()
        .default(""),

    isCover: z.boolean()
        .optional()
        .default(false),

    source: z.enum([
        "",
        "unsplash",
        "cloudinary",
        "external"
    ])
        .optional()
        .default(""),

    photographerName: z.string()
        .trim()
        .max(200)
        .optional()
        .default(""),

    photographerUrl: z.union([
        z.literal(""),
        z.string().trim().url().max(2048)
    ])
        .optional()
        .default(""),

    sourceUrl: z.union([
        z.literal(""),
        z.string().trim().url().max(2048)
    ])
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

export const createDestinationSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(120),

    slug: z.string()
        .trim()
        .toLowerCase()
        .min(2)
        .max(150)
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Slug must contain lowercase letters, numbers and hyphens only."
        ),

    country: z.string()
        .trim()
        .min(2)
        .max(100),

    state: z.string()
        .trim()
        .max(100)
        .optional()
        .default(""),

    city: z.string()
        .trim()
        .max(100)
        .optional()
        .default(""),

    shortDescription: z.string()
        .trim()
        .min(20)
        .max(300),

    description: z.string()
        .trim()
        .min(50)
        .max(5000),

    images: z.array(imageSchema)
        .max(20)
        .optional()
        .default([]),

    location: locationSchema.optional(),

    bestTimeToVisit: z.array(
        z.string().trim().min(2).max(50)
    ).max(12).optional().default([]),

    tags: z.array(
        z.string().trim().min(2).max(50)
    ).max(30).optional().default([]),

    isFeatured: z.boolean()
        .optional()
        .default(false)
}).strict().refine(
    (data) => {
        const coverImages = data.images.filter(
            (image) => image.isCover
        );

        return coverImages.length <= 1;
    },
    {
        message: "Only one image can be selected as the cover image.",
        path: ["images"]
    }
);

export const updateDestinationSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(120)
        .optional(),

    slug: z.string()
        .trim()
        .toLowerCase()
        .min(2)
        .max(150)
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Invalid destination slug."
        )
        .optional(),

    country: z.string()
        .trim()
        .min(2)
        .max(100)
        .optional(),

    state: z.string()
        .trim()
        .max(100)
        .optional(),

    city: z.string()
        .trim()
        .max(100)
        .optional(),

    shortDescription: z.string()
        .trim()
        .min(20)
        .max(300)
        .optional(),

    description: z.string()
        .trim()
        .min(50)
        .max(5000)
        .optional(),

    images: z.array(imageSchema)
        .max(20)
        .optional(),

    location: locationSchema.nullable().optional(),

    bestTimeToVisit: z.array(
        z.string().trim().min(2).max(50)
    ).max(12).optional(),

    tags: z.array(
        z.string().trim().min(2).max(50)
    ).max(30).optional(),

    isFeatured: z.boolean().optional()
}).strict()
.refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided."
    }
)
.refine(
    (data) => {
        if (!data.images) return true;

        return data.images.filter(
            (image) => image.isCover
        ).length <= 1;
    },
    {
        message: "Only one image can be selected as the cover image.",
        path: ["images"]
    }
);

export const updateDestinationStatusSchema = z.object({
    status: z.enum(["draft", "published", "inactive"])
}).strict();

export const destinationQuerySchema = z.object({
    page: z.string()
        .regex(/^[1-9]\d*$/)
        .refine(
            (value) => Number.isSafeInteger(Number(value)),
            "Page value is too large."
        )
        .optional()
        .default("1"),

    limit: z.string()
        .regex(/^[1-9]\d*$/)
        .optional()
        .default("10")
        .refine(
            (value) => Number(value) <= 50,
            "Limit cannot exceed 50."
        ),

    search: z.string()
        .trim()
        .max(100)
        .optional(),

    country: z.string()
        .trim()
        .max(100)
        .optional(),

    featured: z.enum(["true", "false"])
        .optional()
}).strict();
