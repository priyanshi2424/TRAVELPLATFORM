
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import Accommodation from "../../../models/accommodation.model.js";
import RoomAvailability from "../../../models/roomAvailability.model.js";
import AppError from "../../../utils/AppError.js";

const updateMyRoom = async (roomId, hostId, updateData) => {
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
        throw new AppError("Archived rooms cannot be updated.", 400);
    }

    // Check the parent accommodation's guest capacity.
    if (updateData.maxGuests !== undefined) {
        const accommodation = await Accommodation.findById(
            room.accommodation
        ).select("guestCapacity");

        if (!accommodation) {
            throw new AppError("Parent accommodation not found.", 404);
        }

        if (updateData.maxGuests > accommodation.guestCapacity) {
            throw new AppError(
                "Room guest capacity cannot exceed accommodation guest capacity.",
                400
            );
        }
    }

    // Protect existing inventory when reducing total room units.
    if (
        updateData.totalUnits !== undefined &&
        updateData.totalUnits < room.totalUnits
    ) {
        const conflictingAvailability = await RoomAvailability.findOne({
            room: roomId,
            $or: [
                {
                    availableUnits: {
                        $gt: updateData.totalUnits
                    }
                },
                {
                    reservedUnits: {
                        $gt: updateData.totalUnits
                    }
                }
            ]
        }).select("date availableUnits reservedUnits").lean();

        if (conflictingAvailability) {
            throw new AppError(
                `Cannot reduce total units to ${updateData.totalUnits}. Availability or reservations exceed this amount on ${conflictingAvailability.date}.`,
                409
            );
        }
    }

    Object.assign(room, updateData);
    room.updatedBy = hostId;

    await room.save();

    return room;
};

export default updateMyRoom;
