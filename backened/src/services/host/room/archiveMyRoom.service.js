
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import RoomAvailability from "../../../models/roomAvailability.model.js";
import AppError from "../../../utils/AppError.js";

const archiveMyRoom = async (roomId, hostId) => {
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    });

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    if (room.status === "archived") {
        throw new AppError("Room is already archived.", 400);
    }

    // Prevent archiving rooms that have reserved inventory.
    const existingReservations = await RoomAvailability.findOne({
        room: roomId,
        reservedUnits: { $gt: 0 }
    })
        .select("date reservedUnits")
        .lean();

    if (existingReservations) {
        throw new AppError(
            `This room cannot be archived because ${existingReservations.reservedUnits} unit(s) are reserved on ${existingReservations.date}.`,
            409
        );
    }

    room.status = "archived";
    room.archivedAt = new Date();
    room.updatedBy = hostId;

    await room.save();

    return room;
};

export default archiveMyRoom;
