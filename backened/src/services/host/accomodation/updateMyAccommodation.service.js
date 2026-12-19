
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import Destination from "../../../models/destination.model.js";
import AppError from "../../../utils/AppError.js";

const updateMyAccommodation = async (
    accommodationId,
    hostId,
    updateData
) => {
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

    if (
    !["draft", "rejected"].includes(accommodation.status)
) {
        throw new AppError(
            "This accommodation cannot be edited while under review or published.",
            409
        );
    }

    // Verify destination if it is being changed
    if (
        Object.prototype.hasOwnProperty.call(
            updateData,
            "destination"
        ) &&
        updateData.destination
    ) {
        const destination = await Destination.findOne({
            _id: updateData.destination,
            status: "published"
        }).select("_id");

        if (!destination) {
            throw new AppError(
                "Selected destination not found or unavailable.",
                404
            );
        }
    }

    // Check slug uniqueness
    if (updateData.slug) {
        const existingAccommodation = await Accommodation.findOne({
            slug: updateData.slug,
            _id: { $ne: accommodationId }
        }).select("_id");

        if (existingAccommodation) {
            throw new AppError(
                "An accommodation with this slug already exists.",
                409
            );
        }
    }

    Object.assign(accommodation, updateData);
    accommodation.updatedBy = hostId;

    try {
        await accommodation.save();
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "An accommodation with this slug already exists.",
                409
            );
        }

        throw error;
    }

    return accommodation;
};

export default updateMyAccommodation;
