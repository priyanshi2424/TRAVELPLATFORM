
import Restaurant from "../../models/restaurant.model.js";

const getAdminRestaurants = async (query) => {
    const {
        search,
        city,
        status,
        page = 1,
        limit = 12
    } = query;

    const filter = {};

    if (status) {
        filter.status = status;
    }

    if (city) {
        filter.city = {
            $regex: `^${city}$`,
            $options: "i"
        };
    }

    if (search) {
        const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
            { name: { $regex: safeSearch, $options: "i" } },
            { city: { $regex: safeSearch, $options: "i" } },
            { location: { $regex: safeSearch, $options: "i" } }
        ];
    }

    const currentPage = Number(page);
    const pageSize = Number(limit);
    const skip = (currentPage - 1) * pageSize;

    const [restaurants, totalRestaurants] = await Promise.all([
        Restaurant.find(filter)
            .populate("destination", "name slug city state country")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageSize)
            .lean(),

        Restaurant.countDocuments(filter)
    ]);

    return {
        restaurants,
        pagination: {
            currentPage,
            pageSize,
            totalRestaurants,
            totalPages: Math.ceil(totalRestaurants / pageSize)
        }
    };
};

export default getAdminRestaurants;
