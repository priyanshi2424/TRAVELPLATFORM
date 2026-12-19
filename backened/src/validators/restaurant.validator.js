
import { z } from "zod";

const signatureDishSchema = z.object({
    id: z.string().trim().min(1).max(120),
    name: z.string().trim().min(2).max(120),
    category: z.string().trim().min(1).max(80),
    price: z.coerce.number().min(0),
    vegetarian: z.literal(true),
    description: z.string().trim().min(1).max(1000)
});

export const createRestaurantSchema = z.object({
    name: z.string().trim().min(2).max(150),
    slug: z.string().trim().min(2).max(180)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

    city: z.string().trim().min(2).max(100),
    destination: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
    location: z.string().trim().min(2).max(200),

    cuisine: z.array(
        z.string().trim().min(1).max(80)
    ).min(1),

    category: z.string().trim().min(2).max(80),

    rating: z.coerce.number().min(0).max(5).optional(),
    reviewCount: z.coerce.number().int().min(0).optional(),

    priceForTwo: z.coerce.number().min(0),
    vegetarian: z.literal(true),

    openingHours: z.string().trim().min(1).max(200),
    image: z.string().trim().url(),
    description: z.string().trim().min(20).max(3000),

    facilities: z.array(
        z.string().trim().min(1).max(100)
    ).optional(),

    signatureDishes: z.array(signatureDishSchema).optional(),

    status: z.enum([
        "draft",
        "published",
        "inactive"
    ]).optional()
});

export const updateRestaurantSchema = z.object({
    name: z.string().trim().min(2).max(150).optional(),
    city: z.string().trim().min(2).max(100).optional(),
    destination: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
    location: z.string().trim().min(2).max(200).optional(),

    cuisine: z.array(
        z.string().trim().min(1).max(80)
    ).min(1).optional(),

    category: z.string().trim().min(2).max(80).optional(),
    priceForTwo: z.coerce.number().min(0).optional(),
    vegetarian: z.literal(true).optional(),

    openingHours: z.string().trim().min(1).max(200).optional(),
    image: z.string().trim().url().optional(),
    description: z.string().trim().min(20).max(3000).optional(),

    facilities: z.array(
        z.string().trim().min(1).max(100)
    ).optional(),

    signatureDishes: z.array(signatureDishSchema).optional(),

    status: z.enum([
        "draft",
        "published",
        "inactive"
    ]).optional()
}).refine(
    data => Object.keys(data).length > 0,
    { message: "At least one field is required." }
);

export const restaurantQuerySchema = z.object({
    search: z.string().trim().optional(),
    city: z.string().trim().optional(),
    category: z.string().trim().optional(),
    vegetarian: z.coerce.boolean().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12)
}).refine(
    data =>
        data.minPrice === undefined ||
        data.maxPrice === undefined ||
        data.minPrice <= data.maxPrice,
    { message: "Minimum price cannot exceed maximum price." }
);

export const restaurantStatusSchema = z.object({
    status: z.enum(["published", "inactive", "draft"])
});

export const adminRestaurantQuerySchema = z.object({
    search: z.string().trim().optional(),
    city: z.string().trim().optional(),
    status: z.enum([
        "draft",
        "published",
        "inactive",
        "archived"
    ]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12)
});

