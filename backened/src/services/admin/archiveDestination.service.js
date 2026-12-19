
import mongoose from "mongoose";
import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const archiveDestination = async (destinationId, adminId) => {
    try {
        if (!mongoose.isValidObjectId(destinationId)) {
            throw new AppError("Invalid destination ID.", 400);
        }

        const destination = await Destination.findById(destinationId);

        if (!destination) {
            throw new AppError("Destination not found.", 404);
        }

        if (destination.status === "archived") {
            throw new AppError("Destination is already archived.", 409);
        }

        destination.previousStatus = destination.status;
        destination.status = "archived";
        destination.archivedAt = new Date();
        destination.archivedBy = adminId;
        destination.updatedBy = adminId;

        await destination.save();

        return destination;
    } catch (error) {
        if (error.name === "ValidationError") {
            throw new AppError("Destination archive data is invalid.", 400);
        }

        throw error;
    }
};

export default archiveDestination;

