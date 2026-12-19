
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import cloudinary from "../../../config/cloudinary.js";
import AppError from "../../../utils/AppError.js";

const deleteAccommodationImage = async (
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
            "Images can only be deleted from draft or rejected accommodations.",
            409
        );
    }

    const image = accommodation.images.id(imageId);

    if (!image) {
        throw new AppError("Accommodation image not found.", 404);
    }

    const publicId = image.publicId;
    const shouldDeleteFromCloudinary =
        image.source === "cloudinary" && publicId;

    image.deleteOne();

    accommodation.updatedBy = hostId;

    await accommodation.save();

    if (shouldDeleteFromCloudinary) {
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error(
                "Cloudinary image deletion failed:",
                publicId,
                error
            );
        }
    }

    return accommodation;
};

export default deleteAccommodationImage;

