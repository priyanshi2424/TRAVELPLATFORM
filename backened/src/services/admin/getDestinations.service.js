
import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const getDestinations = async ({
    page = 1,
    limit = 10,
    search,
    status,
    isFeatured
} = {}) => {
    // Defensive pagination validation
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

    const filter = {};

    if (search !== undefined) {
        if (typeof search !== "string" || !search.trim()) {
            throw new AppError("Search must be a non-empty string.", 400);
        }

        if (search.length > 100) {
            throw new AppError("Search cannot exceed 100 characters.", 400);
        }

        const escapedSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const searchRegex = new RegExp(escapedSearch, "i");

        filter.$or = [
            { name: searchRegex },
            { city: searchRegex },
            { state: searchRegex },
            { country: searchRegex }
        ];
    }

    if (status !== undefined) {
        if (!["draft", "published", "inactive", "archived"].includes(status)) {
            throw new AppError("Invalid destination status.", 400);
        }

        filter.status = status;
    }

    if (isFeatured !== undefined) {
        if (typeof isFeatured !== "boolean") {
            throw new AppError("Featured filter must be a boolean.", 400);
        }

        filter.isFeatured = isFeatured;
    }

    const [destinations, totalDestinations] = await Promise.all([
        Destination.find(filter)
            .select(
                "name slug country state city shortDescription images location bestTimeToVisit tags status isFeatured createdAt updatedAt"
            )
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Destination.countDocuments(filter)
    ]);

    return {
        destinations,
        pagination: {
            currentPage: page,
            pageSize: limit,
            totalDestinations,
            totalPages: Math.ceil(totalDestinations / limit)
        }
    };
};

export default getDestinations;

