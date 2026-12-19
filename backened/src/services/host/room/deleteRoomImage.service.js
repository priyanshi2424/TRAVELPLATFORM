
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import cloudinary from "../../../config/cloudinary.js";
import AppError from "../../../utils/AppError.js";

const deleteRoomImage = async (roomId, imageId, hostId) => {
    if (
        !mongoose.isValidObjectId(roomId) ||
        !mongoose.isValidObjectId(imageId)
    ) {
        throw new AppError("Invalid room or image ID.", 400);
    }

    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    });

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    if (room.status === "archived") {
        throw new AppError(
            "Images cannot be deleted from archived rooms.",
            409
        );
    }

    const image = room.images.id(imageId);

    if (!image) {
        throw new AppError("Room image not found.", 404);
    }

    const publicId = image.publicId;

    const shouldDeleteFromCloudinary =
        image.source === "cloudinary" && publicId;

    const wasCoverImage = image.isCover;

    image.deleteOne();

    // Promote the first remaining image if the cover was deleted.
    if (wasCoverImage && room.images.length > 0) {
        room.images.forEach((remainingImage, index) => {
            remainingImage.isCover = index === 0;
        });
    }

    room.updatedBy = hostId;

    await room.save();

    // Delete the Cloudinary asset after the database save succeeds.
    if (shouldDeleteFromCloudinary) {
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error(
                "Room Cloudinary image deletion failed:",
                publicId,
                error
            );
        }
    }

    return room;
};

export default deleteRoomImage;
