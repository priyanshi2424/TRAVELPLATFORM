
import mongoose from "mongoose";
import Room from "../../../models/room.model.js";
import RoomPricing from "../../../models/roomPricing.model.js";
import RoomAvailability from "../../../models/roomAvailability.model.js";
import AppError from "../../../utils/AppError.js";

const getRoomCalendar = async (roomId, hostId, month) => {
    if (!mongoose.isValidObjectId(roomId)) {
        throw new AppError("Invalid room ID.", 400);
    }

    const room = await Room.findOne({
        _id: roomId,
        host: hostId
    })
        .select("_id name totalUnits status")
        .lean();

    if (!room) {
        throw new AppError("Room not found.", 404);
    }

    const startDate = `${month}-01`;

    const [year, monthNumber] = month.split("-").map(Number);

    const lastDay = new Date(
        Date.UTC(year, monthNumber, 0)
    ).getUTCDate();

    const endDate = `${month}-${String(lastDay).padStart(2, "0")}`;

    const [pricing, availability] = await Promise.all([
        RoomPricing.findOne({
            room: roomId,
            host: hostId
        }).lean(),

        RoomAvailability.find({
            room: roomId,
            host: hostId,
            date: {
                $gte: startDate,
                $lte: endDate
            }
        })
            .sort({ date: 1 })
            .lean()
    ]);

    return {
        room,
        pricing,
        availability
    };
};

export default getRoomCalendar;

