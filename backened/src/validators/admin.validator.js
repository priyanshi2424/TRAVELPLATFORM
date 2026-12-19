import { z } from "zod";

export const rejectHostApplicationSchema = z.object({
    rejectionReason: z.string()
        .trim()
        .min(10, "Rejection reason must contain at least 10 characters.")
        .max(1000, "Rejection reason cannot exceed 1000 characters.")
}).strict();

export const pendingApplicationsQuerySchema = z.object({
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

export const adminDestinationsQuerySchema = z.object({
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
        ),

    search: z.string()
        .trim()
        .min(1, "Search cannot be empty.")
        .max(100, "Search cannot exceed 100 characters.")
        .optional(),

    status: z.enum(["draft", "published", "inactive", "archived"])
    .optional(),

    isFeatured: z.enum(["true", "false"])
        .optional()
}).strict();