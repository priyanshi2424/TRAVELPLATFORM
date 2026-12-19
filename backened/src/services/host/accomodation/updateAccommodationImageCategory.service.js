
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const allowedCategories = [
    "exterior",
    "living_room",
    "bedroom",
    "bathroom",
    "kitchen",
    "dining_area",
    "amenities",
    "view",
    "other"
];

const updateAccommodationImageCategory = async (
    accommodationId,
    imageId,
    hostId,
    category
) => {
    if (
        !mongoose.isValidObjectId(accommodationId) ||
        !mongoose.isValidObjectId(imageId)
    ) {
        throw new AppError("Invalid accommodation or image ID.", 400);
    }

    if (!allowedCategories.includes(category)) {
        throw new AppError("Invalid image category.", 400);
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
            "Image categories can only be changed for draft or rejected accommodations.",
            409
        );
    }

    const image = accommodation.images.id(imageId);

    if (!image) {
        throw new AppError("Accommodation image not found.", 404);
    }

    image.category = category;
    accommodation.updatedBy = hostId;

    await accommodation.save();

    return accommodation;
};

export default updateAccommodationImageCategory;
