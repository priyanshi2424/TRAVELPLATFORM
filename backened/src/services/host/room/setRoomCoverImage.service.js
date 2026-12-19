
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import AppError from "../../../utils/AppError.js";

const setRoomCoverImage = async (roomId, imageId, hostId) => {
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
            "The cover image cannot be changed for an archived room.",
            409
        );
    }

    const selectedImage = room.images.id(imageId);

    if (!selectedImage) {
        throw new AppError("Room image not found.", 404);
    }

    room.images.forEach((image) => {
        image.isCover = image._id.equals(selectedImage._id);
    });

    room.updatedBy = hostId;

    await room.save();

    return room;
};

export default setRoomCoverImage;
