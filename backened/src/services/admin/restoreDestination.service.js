
import mongoose from "mongoose";

import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const restoreDestination = async (destinationId, adminId) => {
    try {
        // Validate destination ID
        if (!mongoose.isValidObjectId(destinationId)) {
            throw new AppError("Invalid destination ID.", 400);
        }

        // Find destination
        const destination = await Destination.findById(destinationId);

        if (!destination) {
            throw new AppError("Destination not found.", 404);
        }

        // Only archived destinations can be restored
        if (destination.status !== "archived") {
            throw new AppError(
                "Only archived destinations can be restored.",
                409
            );
        }

        // Validate the saved previous status
        const allowedStatuses = ["draft", "published", "inactive"];

        if (!allowedStatuses.includes(destination.previousStatus)) {
            throw new AppError(
                "The destination's previous status is invalid. Manual review is required.",
                409
            );
        }

        // Restore the previous publication status
        destination.status = destination.previousStatus;

        // Clear archive metadata
        destination.previousStatus = null;
        destination.archivedAt = null;
        destination.archivedBy = null;

        // Record the admin performing the restoration
        destination.updatedBy = adminId;

        await destination.save();

        return destination;

    } catch (error) {
        if (error.name === "ValidationError") {
            throw new AppError(
                "Destination restore data is invalid.",
                400
            );
        }

        throw error;
    }
};

export default restoreDestination;

