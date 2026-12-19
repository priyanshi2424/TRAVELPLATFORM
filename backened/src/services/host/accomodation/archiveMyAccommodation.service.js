
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const archiveMyAccommodation = async (accommodationId, hostId) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        host: hostId
    });

    if (!accommodation) {
        throw new AppError("Accommodation not found.", 404);
    }

    if (accommodation.status === "archived") {
        throw new AppError(
            "Accommodation is already archived.",
            409
        );
    }

    if (accommodation.status === "pending_review") {
        throw new AppError(
            "An accommodation awaiting review cannot be archived.",
            409
        );
    }

    accommodation.status = "archived";
    accommodation.archivedAt = new Date();
    accommodation.archivedBy = hostId;

    await accommodation.save();

    return accommodation;
};

export default archiveMyAccommodation;
