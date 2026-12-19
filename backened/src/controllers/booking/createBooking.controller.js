
import createBooking from "../../../services/booking/createBooking.service.js";

export const createBookingController = async (req, res, next) => {
    try {
        const booking = await createBooking(
            req.userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Booking created successfully.",
            booking
        });
    } catch (error) {
        return next(error);
    }
};
