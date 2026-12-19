
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import AppError from "../../../utils/AppError.js";

const getMyRoomById = async (roomId, hostId) => {
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    })
      .populate(
    "accommodation",
    "name slug address.city address.country"
)
        .lean();

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    return room;
};

export default getMyRoomById;
