
import mongoose from "mongoose";

import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const getDestinationById = async (destinationId) => {
    if (!mongoose.isValidObjectId(destinationId)) {
        throw new AppError("Invalid destination ID.", 400);
    }

    const destination = await Destination.findById(destinationId)
        .select(
            "name slug country state city shortDescription description images location bestTimeToVisit tags status isFeatured createdBy updatedBy createdAt updatedAt"
        )
        .populate({
            path: "createdBy",
            select: "name"
        })
        .populate({
            path: "updatedBy",
            select: "name"
        })
        .lean();

    if (!destination) {
        throw new AppError("Destination not found.", 404);
    }

    return destination;
};

export default getDestinationById;
