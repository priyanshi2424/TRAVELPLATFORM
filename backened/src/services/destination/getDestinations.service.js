
import Destination from "../../models/destination.model.js";

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getDestinations = async (query) => {
    const page = Number(query.page);
    const limit = Number(query.limit);

    const skip = (page - 1) * limit;

    // Public users can only see published destinations
    const filter = {
        status: "published"
    };

    // Search destination name, city and state
    if (query.search) {
        const searchRegex = new RegExp(
            escapeRegex(query.search),
            "i"
        );

        filter.$or = [
            { name: searchRegex },
            { city: searchRegex },
            { state: searchRegex }
        ];
    }

    // Filter by country
    if (query.country) {
        filter.country = new RegExp(
            `^${escapeRegex(query.country)}$`,
            "i"
        );
    }

    // Filter featured destinations
    if (query.featured !== undefined) {
        filter.isFeatured = query.featured === "true";
    }

    const [destinations, totalDestinations] = await Promise.all([
        Destination.find(filter)
            .select(
                "name slug country state city shortDescription images location bestTimeToVisit tags isFeatured createdAt"
            )
            .sort({
                isFeatured: -1,
                createdAt: -1
            })
            .skip(skip)
            .limit(limit)
            .lean(),

        Destination.countDocuments(filter)
    ]);

    return {
        destinations,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalDestinations / limit),
            totalDestinations,
            limit,
            hasNextPage: page * limit < totalDestinations,
            hasPreviousPage: page > 1
        }
    };
};

export default getDestinations;
