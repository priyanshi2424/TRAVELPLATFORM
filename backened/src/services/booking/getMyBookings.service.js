
import Booking from "../../models/booking.model.js";
import AppError from "../../utils/AppError.js";

const getMyBookings = async (guestId, query = {}) => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 50
    ) {
        throw new AppError("Invalid pagination values.", 400);
    }

    const skip = (page - 1) * limit;

    const filter = {
        guest: guestId
    };

    const [bookings, total] = await Promise.all([
        Booking.find(filter)
            .populate("accommodation", "name slug images address")
            .populate("room", "name roomType")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Booking.countDocuments(filter)
    ]);

    return {
        bookings,
        pagination: {
            currentPage: page,
            pageSize: limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export default getMyBookings;
