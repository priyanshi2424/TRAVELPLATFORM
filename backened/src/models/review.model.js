
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const reviewSchema = new Schema(
    {
        // Customer who wrote the review.
        guest: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Accommodation being reviewed.
        accommodation: {
            type: Schema.Types.ObjectId,
            ref: "Accommodation",
            required: true
        },

        // Booking that makes the customer eligible.
        booking: {
            type: Schema.Types.ObjectId,
            ref: "Booking",
            required: true
        },

        // Rating from 1 to 5.
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: "Rating must be a whole number."
            }
        },

        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 100
        },

        comment: {
            type: String,
            required: true,
            trim: true,
            minlength: 10,
            maxlength: 2000
        }
    },
    {
        timestamps: true
    }
);

// One review per customer for each accommodation.
reviewSchema.index(
    {
        guest: 1,
        accommodation: 1
    },
    {
        unique: true
    }
);

// Public accommodation review listing.
reviewSchema.index({
    accommodation: 1,
    createdAt: -1
});

// Booking can be reviewed only once.
reviewSchema.index(
    {
        booking: 1
    },
    {
        unique: true
    }
);

const Review = model("Review", reviewSchema);

export default Review;
