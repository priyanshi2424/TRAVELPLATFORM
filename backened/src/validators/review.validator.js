
import { z } from "zod";

// Validate MongoDB ObjectId.
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid ID format."
);

// Validate review rating, title and comment.
const reviewFields = {
    rating: z.number()
        .int("Rating must be a whole number.")
        .min(1, "Minimum rating is 1.")
        .max(5, "Maximum rating is 5."),

    title: z.string()
        .trim()
        .min(3, "Review title must contain at least 3 characters.")
        .max(100, "Review title cannot exceed 100 characters."),

    comment: z.string()
        .trim()
        .min(10, "Review comment must contain at least 10 characters.")
        .max(2000, "Review comment cannot exceed 2000 characters.")
};

// Create a review.
export const createReviewSchema = z.object({
    bookingId: objectIdSchema,

    rating: reviewFields.rating,

    title: reviewFields.title,

    comment: reviewFields.comment
}).strict();

// Update an existing review.
export const updateReviewSchema = z.object({
    rating: reviewFields.rating.optional(),

    title: reviewFields.title.optional(),

    comment: reviewFields.comment.optional()
})
.strict()
.refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one review field must be provided."
    }
);

// Validate review ID in route parameters.
export const reviewIdParamSchema = z.object({
    reviewId: objectIdSchema
}).strict();
