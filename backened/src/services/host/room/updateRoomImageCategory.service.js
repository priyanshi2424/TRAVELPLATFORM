
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import AppError from "../../../utils/AppError.js";

const allowedCategories = [
    "bedroom",
    "bathroom",
    "view",
    "other"
];

const updateRoomImageCategory = async (
    roomId,
    imageId,
    hostId,
    category
) => {
    if (
        !mongoose.isValidObjectId(roomId) ||
        !mongoose.isValidObjectId(imageId)
    ) {
        throw new AppError("Invalid room or image ID.", 400);
    }

    if (!allowedCategories.includes(category)) {
        throw new AppError("Invalid room image category.", 400);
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
            "Image categories cannot be changed for archived rooms.",
            409
        );
    }

    const image = room.images.id(imageId);

    if (!image) {
        throw new AppError("Room image not found.", 404);
    }

    image.category = category;
    room.updatedBy = hostId;

    await room.save();

    return room;
};

export default updateRoomImageCategory;
