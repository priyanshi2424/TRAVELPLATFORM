
import mongoose from "mongoose";

import Review from "../../models/review.model.js";
import AppError from "../../utils/AppError.js";

const updateReview = async (guestId, reviewId, updateData) => {
    if (!mongoose.Types.ObjectId.isValid(guestId)) {
        throw new AppError("Invalid customer ID.", 400);
    }

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        throw new AppError("Invalid review ID.", 400);
    }

    const allowedFields = ["rating", "title", "comment"];

    const updates = {};

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            updates[field] = updateData[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new AppError("No valid review fields provided.", 400);
    }

    const review = await Review.findOneAndUpdate(
        {
            _id: reviewId,
            guest: guestId
        },
        {
            $set: updates
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!review) {
        throw new AppError(
            "Review not found or you are not authorized to update it.",
            404
        );
    }

    return review;
};

export default updateReview;
