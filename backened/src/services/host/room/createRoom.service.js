
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const createRoom = async (accommodationId, hostId, roomData) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    // Verify that the accommodation belongs to this host
    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        host: hostId
    }).select("_id guestCapacity status");

    if (!accommodation) {
        throw new AppError("Accommodation not found.", 404);
    }

    // Only published accommodations can receive active room inventory
    if (accommodation.status !== "published") {
        throw new AppError(
            "Rooms can only be added to published accommodations.",
            400
        );
    }

    // Validate room guest capacity against its parent accommodation
    if (roomData.maxGuests > accommodation.guestCapacity) {
        throw new AppError(
            "Room guest capacity cannot exceed accommodation guest capacity.",
            400
        );
    }

    // Create room with trusted ownership and parent references
    const room = await Room.create({
        ...roomData,
        accommodation: accommodation._id,
        host: hostId,
        images: [],
        status: "draft"
    });

    return room;
};

export default createRoom;
