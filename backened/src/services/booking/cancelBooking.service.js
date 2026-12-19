
import mongoose from "mongoose";

import Booking from "../../models/booking.model.js";
import RoomAvailability from "../../models/roomAvailability.model.js";
import AppError from "../../utils/AppError.js";

const cancelBooking = async (guestId, bookingId, reason = "") => {
    if (
        !mongoose.isValidObjectId(guestId) ||
        !mongoose.isValidObjectId(bookingId)
    ) {
        throw new AppError("Invalid customer or booking ID.", 400);
    }

    const session = await mongoose.startSession();

    let cancelledBooking;

    try {
        await session.withTransaction(async () => {
            // Find a booking belonging to this customer.
            const booking = await Booking.findOne({
                _id: bookingId,
                guest: guestId
            }).session(session);

            if (!booking) {
                throw new AppError("Booking not found.", 404);
            }

            // Only pending or confirmed bookings can be cancelled.
            if (!["pending", "confirmed"].includes(booking.status)) {
                throw new AppError(
                    "This booking cannot be cancelled.",
                    409
                );
            }

            // Do not allow cancellation after the stay has started.
            const today = new Date().toISOString().slice(0, 10);

            if (booking.checkIn <= today) {
                throw new AppError(
                    "Bookings cannot be cancelled on or after the check-in date.",
                    400
                );
            }

            // Restore reserved inventory for every occupied night.
            for (const night of booking.nightlyPrices) {
                const availability =
                    await RoomAvailability.findOneAndUpdate(
                        {
                            room: booking.room,
                            date: night.date,

                            $expr: {
                                $gte: [
                                    { $ifNull: ["$reservedUnits", 0] },
                                    booking.numberOfUnits
                                ]
                            }
                        },
                        {
                            $inc: {
                                reservedUnits: -booking.numberOfUnits
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                if (!availability) {
                    throw new AppError(
                        `Could not restore room inventory for ${night.date}. Please contact support.`,
                        409
                    );
                }
            }

            // Update only if the booking is still cancellable.
            cancelledBooking = await Booking.findOneAndUpdate(
                {
                    _id: booking._id,
                    guest: guestId,
                    status: { $in: ["pending", "confirmed"] }
                },
                {
                    $set: {
                        status: "cancelled",
                        cancelledAt: new Date(),
                        cancellationReason: reason
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!cancelledBooking) {
                throw new AppError(
                    "Booking could not be cancelled. Please refresh and try again.",
                    409
                );
            }
        });
    } finally {
        await session.endSession();
    }

    return cancelledBooking;
};

export default cancelBooking;
