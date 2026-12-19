
import mongoose from "mongoose";

import Review from "../../models/review.model.js";
import AppError from "../../utils/AppError.js";

const deleteReview = async (guestId, reviewId) => {
    if (!mongoose.Types.ObjectId.isValid(guestId)) {
        throw new AppError("Invalid customer ID.", 400);
    }

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        throw new AppError("Invalid review ID.", 400);
    }

    const review = await Review.findOneAndDelete({
        _id: reviewId,
        guest: guestId
    });

    if (!review) {
        throw new AppError(
            "Review not found or you are not authorized to delete it.",
            404
        );
    }

    return review;
};

export default deleteReview;
