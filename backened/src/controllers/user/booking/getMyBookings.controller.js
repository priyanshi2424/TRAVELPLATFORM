
import getMyBookings from "../../../services/booking/getMyBookings.service.js";

export const getMyBookingsController = async (req, res, next) => {
    try {
        const result = await getMyBookings(req.userId, req.query);

        return res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully.",
            ...result
        });
    } catch (error) {
        return next(error);
    }
};
