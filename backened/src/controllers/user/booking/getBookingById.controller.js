
import getBookingById from "../../../services/booking/getBookingById.service.js";

export const getBookingByIdController = async (req, res, next) => {
    try {
        const booking = await getBookingById(
            req.userId,
            req.params.bookingId
        );

        return res.status(200).json({
            success: true,
            message: "Booking details retrieved successfully.",
            booking
        });
    } catch (error) {
        return next(error);
    }
};
