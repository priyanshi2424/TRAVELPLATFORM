import mongoose from "mongoose";
import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const rejectAccommodation = async (accommodationId, adminId, reason) => {
    if (!mongoose.Types.ObjectId.isValid(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOneAndUpdate(
        {
            _id: accommodationId,
            status: "pending_review"
        },
        {
            $set: {
                status: "rejected",
                rejectionReason: reason,
                reviewedBy: adminId,
                reviewedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!accommodation) {
        const existingAccommodation = await Accommodation.findById(
            accommodationId
        ).select("status");

        if (!existingAccommodation) {
            throw new AppError("Accommodation not found.", 404);
        }

        throw new AppError(
            "Only accommodations pending review can be rejected.",
            409
        );
    }

    return accommodation;
};

export default rejectAccommodation;