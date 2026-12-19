
import Accommodation from "../../../models/accommodation.model.js";
import AppError from "../../../utils/AppError.js";

const getPendingAccommodations = async (page = 1, limit = 10) => {
    if (!Number.isSafeInteger(page) || page < 1) {
        throw new AppError("Page must be a positive safe integer.", 400);
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 50
    ) {
        throw new AppError("Limit must be between 1 and 50.", 400);
    }

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
        throw new AppError("Pagination value is too large.", 400);
    }

    const filter = { status: "pending_review" };

    const [accommodations, totalAccommodations] = await Promise.all([
        Accommodation.find(filter)
            .select(
                "host destination name slug propertyType listingType summary address images guestCapacity status createdAt"
            )
            .populate("host", "name email")
            .populate("destination", "name slug")
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Accommodation.countDocuments(filter)
    ]);

    return {
        accommodations,
        pagination: {
            currentPage: page,
            pageSize: limit,
            totalAccommodations,
            totalPages: Math.ceil(totalAccommodations / limit)
        }
    };
};

export default getPendingAccommodations;
