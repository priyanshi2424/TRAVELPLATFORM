
import mongoose from "mongoose";

import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const updateDestinationStatus = async (
    destinationId,
    status,
    adminId
) => {
    try {
        // Validate MongoDB document ID
        if (!mongoose.isValidObjectId(destinationId)) {
            throw new AppError(
                "Invalid destination ID.",
                400
            );
        }

        // Find the destination
        const destination = await Destination.findById(
            destinationId
        );

        if (!destination) {
            throw new AppError(
                "Destination not found.",
                404
            );
        }


        // Archived destinations must use the restore operation
        if (destination.status === "archived") {
            throw new AppError(
                "Archived destinations must be restored before changing their status.",
                409
            );
        }

        // Update publication status and admin audit field
        destination.status = status;
        destination.updatedBy = adminId;

        await destination.save();

        return destination;

    } catch (error) {
        if (error.name === "ValidationError") {
            throw new AppError(
                "Destination status is invalid.",
                400
            );
        }

        throw error;
    }
};

export default updateDestinationStatus;
