
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const submitAccommodationForReview = async (
    accommodationId,
    hostId
) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        host: hostId
    });

    if (!accommodation) {
        throw new AppError("Accommodation not found.", 404);
    }

    if (!["draft", "rejected"].includes(accommodation.status)) {
        throw new AppError(
            "Only draft or rejected accommodations can be submitted.",
            409
        );
    }

    if (!accommodation.images.length) {
        throw new AppError(
            "Add at least one property image before submitting.",
            400
        );
    }

    const hasCoverImage = accommodation.images.some(
        (image) => image.isCover
    );

    if (!hasCoverImage) {
        throw new AppError(
            "Select one cover image before submitting.",
            400
        );
    }

    accommodation.status = "pending_review";
    accommodation.rejectionReason = "";
    accommodation.reviewedBy = null;
    accommodation.reviewedAt = null;
    accommodation.updatedBy = hostId;

    await accommodation.save();

    return accommodation;
};

export default submitAccommodationForReview;
