
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import RoomPricing from "../../../models/roomPricing.model.js";
import AppError from "../../../utils/AppError.js";

const updateRoomPricing = async (roomId, hostId, pricingData) => {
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
        throw new AppError(
            "Archived rooms cannot have their pricing updated.",
            409
        );
    }

    const pricing = await RoomPricing.findOneAndUpdate(
        {
            room: roomId,
            host: hostId
        },
        {
            $set: {
                basePrice: pricingData.basePrice,
                weekendPrice: pricingData.weekendPrice,
                currency: "INR",
                updatedBy: hostId
            },
            $setOnInsert: {
                room: roomId,
                host: hostId
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );

    return pricing;
};

export default updateRoomPricing;
