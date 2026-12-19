
import cancelBooking from "../../../services/booking/cancelBooking.service.js";

export const cancelBookingController = async (req, res, next) => {
    try {
        const booking = await cancelBooking(
            req.userId,
            req.params.bookingId,
            req.body.reason
        );

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully.",
            booking
        });
    } catch (error) {
        return next(error);
    }
};
