

import HostApplication from "../../models/hostApplication.model.js";
import AppError from "../../utils/AppError.js";

const getPendingApplications = async (page = 1, limit = 10) => {
    // Defensive validation: never trust values passed to the service.
    if (!Number.isSafeInteger(page) || page < 1) {
        throw new AppError("Page must be a positive safe integer.", 400);
    }

    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
        throw new AppError("Limit must be between 1 and 50.", 400);
    }

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
        throw new AppError("Pagination value is too large.", 400);
    }

    const [applications, totalApplications] = await Promise.all([
        HostApplication.find({ status: "pending" })
            .select(
                "applicant hostingType experience description status createdAt"
            )
            .populate({
                path: "applicant",
                select: "name email"
            })
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        HostApplication.countDocuments({ status: "pending" })
    ]);

    return {
        applications,
        pagination: {
            currentPage: page,
            pageSize: limit,
            totalApplications,
            totalPages: Math.ceil(totalApplications / limit)
        }
    };
};

export default getPendingApplications;
