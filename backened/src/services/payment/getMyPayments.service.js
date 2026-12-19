
import Payment from "../../models/payment.model.js";
import AppError from "../../utils/AppError.js";

const getMyPayments = async (guestId, query = {}) => {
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

    const [payments, total] = await Promise.all([
        Payment.find(filter)
            .populate("booking", "bookingReference status checkIn checkOut")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Payment.countDocuments(filter)
    ]);

    return {
        payments,
        pagination: {
            currentPage: page,
            pageSize: limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export default getMyPayments;
