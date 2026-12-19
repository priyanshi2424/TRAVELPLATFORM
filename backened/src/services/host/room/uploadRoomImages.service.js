
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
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
                if (error) return reject(error);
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

const uploadRoomImages = async (roomId, hostId, files) => {
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    if (!Array.isArray(files) || files.length === 0) {
        throw new AppError("Please select at least one room image.", 400);
    }

    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    });

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    if (room.status === "archived") {
        throw new AppError("Cannot upload images to an archived room.", 409);
    }

    if (room.images.length + files.length > 20) {
        throw new AppError(
            "A room can have a maximum of 20 images.",
            400
        );
    }

    const folder = `travelplatform/rooms/${roomId}`;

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

            const hasCoverImage = room.images.some(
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

        room.images.push(...uploadedImages);
        room.updatedBy = hostId;

        await room.save();

        return room;
    } catch (error) {
        await deleteCloudinaryImages(uploadedPublicIds);
        throw error;
    }
};

export default uploadRoomImages;

