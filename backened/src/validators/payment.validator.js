
import { z } from "zod";

export const simulatePaymentSchema = z.object({
    bookingId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid booking ID."),

    outcome: z.enum(["success", "failure"])
});

