
import mongoose from "mongoose";

import Review from "../../models/review.model.js";
import Booking from "../../models/booking.model.js";
import AppError from "../../utils/AppError.js";

const createReview = async (guestId, reviewData) => {
    const { bookingId, rating, title, comment } = reviewData;

    if (!mongoose.Types.ObjectId.isValid(guestId)) {
        throw new AppError("Invalid customer ID.", 400);
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        throw new AppError("Invalid booking ID.", 400);
    }

    const session = await mongoose.startSession();

    try {
        let createdReview;

        await session.withTransaction(async () => {
            // Find a booking belonging to this customer.
            const booking = await Booking.findOne({
                _id: bookingId,
                guest: guestId
            }).session(session);

            if (!booking) {
                throw new AppError(
                    "Booking not found or you are not authorized to review it.",
                    404
                );
            }

            // Only confirmed or already completed bookings qualify.
            if (!["confirmed", "completed"].includes(booking.status)) {
                throw new AppError(
                    "Only confirmed bookings can be reviewed.",
                    400
                );
            }

            // Checkout date must have passed.
            const today = new Date().toISOString().slice(0, 10);

            if (booking.checkOut >= today) {
                throw new AppError(
                    "You can review this accommodation after your checkout date.",
                    400
                );
            }

            // A customer can review an accommodation only once.
            const existingReview = await Review.findOne({
                guest: guestId,
                accommodation: booking.accommodation
            }).session(session);

            if (existingReview) {
                throw new AppError(
                    "You have already reviewed this accommodation.",
                    409
                );
            }

            // A booking can be used for only one review.
            const existingBookingReview = await Review.findOne({
                booking: booking._id
            }).session(session);

            if (existingBookingReview) {
                throw new AppError(
                    "This booking has already been reviewed.",
                    409
                );
            }

            const reviews = await Review.create(
                [
                    {
                        guest: guestId,
                        accommodation: booking.accommodation,
                        booking: booking._id,
                        rating,
                        title,
                        comment
                    }
                ],
                { session }
            );

            createdReview = reviews[0];

            // Mark the stay completed after successful review creation.
            booking.status = "completed";
            await booking.save({ session });
        });

        return createdReview;
    } finally {
        await session.endSession();
    }
};

export default createReview;
