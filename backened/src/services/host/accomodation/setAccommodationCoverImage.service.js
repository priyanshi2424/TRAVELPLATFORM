
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const setAccommodationCoverImage = async (
    accommodationId,
    imageId,
    hostId
) => {
    if (
        !mongoose.isValidObjectId(accommodationId) ||
        !mongoose.isValidObjectId(imageId)
    ) {
        throw new AppError("Invalid accommodation or image ID.", 400);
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
            "The cover image can only be changed for draft or rejected accommodations.",
            409
        );
    }

    const selectedImage = accommodation.images.id(imageId);

    if (!selectedImage) {
        throw new AppError("Accommodation image not found.", 404);
    }

    accommodation.images.forEach((image) => {
        image.isCover = image._id.equals(selectedImage._id);
    });

    accommodation.updatedBy = hostId;

    await accommodation.save();

    return accommodation;
};

export default setAccommodationCoverImage;
