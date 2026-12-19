
import mongoose from "mongoose";

import Room from "../../../models/room.model.js";
import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const getMyRooms = async (
    accommodationId,
    hostId,
    page = 1,
    limit = 10
) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    if (!Number.isSafeInteger(page) || page < 1) {
        throw new AppError("Invalid page number.", 400);
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 50
    ) {
        throw new AppError(
            "Limit must be between 1 and 50.",
            400
        );
    }

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
        throw new AppError(
            "Pagination value is too large.",
            400
        );
    }

    // Verify accommodation ownership
    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        host: hostId
    }).select("_id");

    if (!accommodation) {
        throw new AppError("Accommodation not found.", 404);
    }

    const filter = {
        accommodation: accommodationId,
        host: hostId,
        status: { $ne: "archived" }
    };

    const [rooms, totalRooms] = await Promise.all([
        Room.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Room.countDocuments(filter)
    ]);

    return {
        rooms,
        pagination: {
            currentPage: page,
            pageSize: limit,
            totalRooms,
            totalPages: Math.ceil(totalRooms / limit)
        }
    };
};

export default getMyRooms;
