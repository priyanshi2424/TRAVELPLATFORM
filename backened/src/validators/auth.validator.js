

import { z } from "zod";

// Strong password validation for registration
export const passwordSchema = z.string()
    .min(8, "Password must contain at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password cannot exceed 72 bytes"
    );

// Reusable email validation
const emailSchema = z.string()
    .trim()
    .toLowerCase()
    .max(254, "Email cannot exceed 254 characters")
    .email("Please enter a valid email address")
    .refine((email) => {
        const [localPart, domain] = email.split("@");

        return (
            Boolean(localPart) &&
            Boolean(domain) &&
            localPart.length <= 64 &&
            domain.includes(".") &&
            !domain.startsWith(".") &&
            !domain.endsWith(".")
        );
    }, "Please enter a valid email address");

// Registration validation
export const registerSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(80, "Name cannot exceed 80 characters"),

    email: emailSchema,

    password: passwordSchema
});

// Login validation
export const loginSchema = z.object({
    email: emailSchema,

    password: z.string()
        .min(1, "Password is required")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        )
});
