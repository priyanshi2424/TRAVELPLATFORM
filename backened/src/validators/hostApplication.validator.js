
import { z } from "zod";

export const createHostApplicationSchema = z.object({
    hostingType: z.enum(
        ["individual", "business"],
        {
            error: "Choose individual or business hosting."
        }
    ),

    experience: z.string()
        .trim()
        .max(1000, "Experience cannot exceed 1000 characters")
        .optional()
        .default(""),

    description: z.string()
        .trim()
        .min(30, "Description must contain at least 30 characters")
        .max(2000, "Description cannot exceed 2000 characters")
}).strict();
