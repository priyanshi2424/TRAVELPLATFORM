
import mongoose from "mongoose";

import Accommodation from "../../../models/accommodation.model.js";
import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";

const approveAccommodation = async (accommodationId, adminId) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        status: "pending_review"
    }).select("host");

    if (!accommodation) {
        throw new AppError(
            "Pending accommodation not found or already reviewed.",
            404
        );
    }

    const host = await User.findOne({
        _id: accommodation.host,
        status: "active",
        roles: "host"
    }).select("_id");

    if (!host) {
        throw new AppError(
            "Host account is not active or no longer authorized.",
            409
        );
    }

    const approvedAccommodation =
        await Accommodation.findOneAndUpdate(
            {
                _id: accommodationId,
                status: "pending_review"
            },
            {
                $set: {
                    status: "published",
                    reviewedBy: adminId,
                    reviewedAt: new Date(),
                    rejectionReason: ""
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

    if (!approvedAccommodation) {
        throw new AppError(
            "This accommodation has already been reviewed.",
            409
        );
    }

    return approvedAccommodation;
};

export default approveAccommodation;
