import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const updateRoomStatus = async (roomId, hostId, status) => {
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    if (!["active", "inactive"].includes(status)) {
        throw new AppError("Invalid room status.", 400);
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
            "Archived rooms cannot change status.",
            409
        );
    }

    if (room.status === status) {
        throw new AppError(
            `Room is already ${status}.`,
            409
        );
    }

    // An active room requires a published parent accommodation.
    if (status === "active") {
        const accommodation = await Accommodation.findOne({
            _id: room.accommodation,
            host: hostId
        }).select("_id status");

        if (!accommodation) {
            throw new AppError(
                "Parent accommodation not found.",
                404
            );
        }

        if (accommodation.status !== "published") {
            throw new AppError(
                "Rooms can only be activated when their accommodation is published.",
                400
            );
        }
    }

    room.status = status;
    room.updatedBy = hostId;

    await room.save();

    return room;
};

export default updateRoomStatus;