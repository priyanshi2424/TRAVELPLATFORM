
import { z } from "zod";
import { passwordSchema } from "./auth.validator.js";

const preferencesSchema = z.object({
    preferredLanguage: z.string().trim().min(2).max(10).optional(),
    preferredCurrency: z.string().trim().length(3).optional(),
    travelInterests: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    accommodationTypes: z.array(z.string().trim().min(1).max(40)).max(10).optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    "At least one preference must be provided"
);

export const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(80).optional(),

    phone: z.string()
        .trim()
        .min(7)
        .max(20)
        .regex(/^[+0-9()\-\s]+$/)
        .optional(),

    avatar: z.string().url().max(2048).optional(),

    preferences: preferencesSchema.optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    "At least one profile field must be provided"
);

export const changePasswordSchema = z.object({
    currentPassword: z.string()
        .min(1, "Current password is required")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        ),

    newPassword: passwordSchema
}).strict().refine(
    (data) => data.currentPassword !== data.newPassword,
    {
        message: "New password must be different from current password",
        path: ["newPassword"]
    }
);

// Account deletion validation
export const deleteAccountSchema = z.object({
    currentPassword: z.string()
        .min(1, "Current password is required")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        )
}).strict();
