
import mongoose from "mongoose";

import Accommodation from "../../models/accommodation.model.js";
import AppError from "../../utils/AppError.js";

const getMyAccommodationById = async (accommodationId, hostId) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        host: hostId
    })
        .populate("destination", "name slug country city")
        .lean();

    if (!accommodation) {
        throw new AppError("Accommodation not found.", 404);
    }

    return accommodation;
};

export default getMyAccommodationById;
