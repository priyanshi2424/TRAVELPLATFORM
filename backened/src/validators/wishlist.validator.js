
import { z } from "zod";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid accommodation ID.");

export const wishlistAccommodationParamSchema = z
    .object({
        accommodationId: objectIdSchema
    })
    .strict();

    