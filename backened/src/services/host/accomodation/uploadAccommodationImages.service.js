

import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import cloudinary from "../../../config/cloudinary.js";
import AppError from "../../../utils/AppError.js";

const uploadToCloudinary = (buffer, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

const deleteCloudinaryImages = async (publicIds) => {
    for (const publicId of publicIds) {
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error(
                "Cloudinary cleanup failed:",
                publicId,
                error
            );
        }
    }
};

const uploadAccommodationImages = async (
    accommodationId,
    hostId,
    files
) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    if (!Array.isArray(files) || files.length === 0) {
        throw new AppError("Please select at least one image.", 400);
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
            "Images can only be uploaded to draft or rejected accommodations.",
            409
        );
    }

    if (accommodation.images.length + files.length > 20) {
        throw new AppError(
            "An accommodation can have a maximum of 20 images.",
            400
        );
    }

    const folder =
        `travelplatform/accommodations/${accommodationId}`;

    const uploadedImages = [];
    const uploadedPublicIds = [];

    try {
        for (const file of files) {
            const result = await uploadToCloudinary(
                file.buffer,
                folder
            );

            if (
                typeof result?.public_id === "string" &&
                result.public_id.trim()
            ) {
                uploadedPublicIds.push(result.public_id);
            }

            if (
                typeof result?.secure_url !== "string" ||
                !result.secure_url.startsWith("https://") ||
                typeof result?.public_id !== "string" ||
                !result.public_id.trim()
            ) {
                throw new AppError(
                    "Cloudinary returned an invalid image response.",
                    502
                );
            }

            const hasCoverImage = accommodation.images.some(
                (image) => image.isCover
            );

            uploadedImages.push({
                url: result.secure_url,
                publicId: result.public_id,
                category: "other",
                isCover: !hasCoverImage && uploadedImages.length === 0,
                source: "cloudinary"
            });
        }

        accommodation.images.push(...uploadedImages);
        accommodation.updatedBy = hostId;

        await accommodation.save();

        return accommodation;

    } catch (error) {
        await deleteCloudinaryImages(uploadedPublicIds);
        throw error;
    }
};

export default uploadAccommodationImages;
