
import mongoose from "mongoose";

import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const updateDestination = async (
    destinationId,
    updateData,
    adminId
) => {
    try {
        // Validate destination ID
        if (!mongoose.isValidObjectId(destinationId)) {
            throw new AppError(
                "Invalid destination ID.",
                400
            );
        }

        // Find destination
        const destination = await Destination.findById(
            destinationId
        );

        if (!destination) {
            throw new AppError(
                "Destination not found.",
                404
            );
        }

        // Update only the fields provided by the admin
        Object.assign(destination, updateData);

        // Track the admin who made the latest update
        destination.updatedBy = adminId;

        // Validate and save changes
        await destination.save();

        return destination;

    } catch (error) {
        // Handle duplicate slug
        if (error.code === 11000) {
            throw new AppError(
                "A destination with this slug already exists.",
                409
            );
        }

        // Handle Mongoose validation errors
        if (error.name === "ValidationError") {
            throw new AppError(
                "Destination data is invalid.",
                400
            );
        }

        throw error;
    }
};

export default updateDestination;

