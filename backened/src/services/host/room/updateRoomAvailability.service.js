
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import RoomAvailability from "../../../models/roomAvailability.model.js";
import AppError from "../../../utils/AppError.js";
import {
    roomAvailabilityDateSchema
} from "../../../validators/roomAvailability.validator.js";

const updateRoomAvailability = async (
    roomId,
    hostId,
    date,
    availabilityData
) => {
    // Validate room ID.
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    // Validate date.
    const dateValidation = roomAvailabilityDateSchema.safeParse(date);

    if (!dateValidation.success) {
        throw new AppError(
            "Invalid availability date. Use a valid YYYY-MM-DD date.",
            400
        );
    }

    // Verify room ownership.
    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    });

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    if (room.status === "archived") {
        throw new AppError(
            "Archived rooms cannot have their availability updated.",
            409
        );
    }

    // Host-configured availability cannot exceed total inventory.
    if (availabilityData.availableUnits > room.totalUnits) {
        throw new AppError(
            `Available units cannot exceed the room's total units (${room.totalUnits}).`,
            400
        );
    }

    // Check existing reservations for this date.
    const existingAvailability = await RoomAvailability.findOne({
        room: roomId,
        date
    }).lean();

    const reservedUnits = existingAvailability?.reservedUnits ?? 0;

    // Never allow configured availability below reserved inventory.
    if (availabilityData.availableUnits < reservedUnits) {
        throw new AppError(
            `Availability cannot be lower than the ${reservedUnits} already reserved units.`,
            409
        );
    }

    // A date with reservations cannot be blocked.
    if (availabilityData.blocked && reservedUnits > 0) {
        throw new AppError(
            "This date cannot be blocked because rooms are already reserved.",
            409
        );
    }

    // Update an existing availability record.
    if (existingAvailability) {
        const availability = await RoomAvailability.findOneAndUpdate(
            {
                room: roomId,
                date,

                // Recheck reservation count atomically before updating.
                $expr: {
                    $and: [
                        {
                            $lte: [
                                {
                                    $ifNull: ["$reservedUnits", 0]
                                },
                                availabilityData.availableUnits
                            ]
                        },
                        {
                            $or: [
                                {
                                    $eq: [
                                        availabilityData.blocked,
                                        false
                                    ]
                                },
                                {
                                    $eq: [
                                        {
                                            $ifNull: ["$reservedUnits", 0]
                                        },
                                        0
                                    ]
                                }
                            ]
                        }
                    ]
                }
            },
            {
                $set: {
                    host: hostId,
                    blocked: availabilityData.blocked,
                    availableUnits: availabilityData.availableUnits,
                    customPrice: availabilityData.customPrice,
                    updatedBy: hostId
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!availability) {
            throw new AppError(
                "Availability could not be updated because reservations may have changed. Please refresh and try again.",
                409
            );
        }

        return availability;
    }

    // Create a new availability record.
    // New dates start with zero reserved units.
    const availability = new RoomAvailability({
        room: roomId,
        host: hostId,
        date,
        blocked: availabilityData.blocked,
        availableUnits: availabilityData.availableUnits,
        reservedUnits: 0,
        customPrice: availabilityData.customPrice,
        updatedBy: hostId
    });

    await availability.save();

    return availability;
};

export default updateRoomAvailability;
