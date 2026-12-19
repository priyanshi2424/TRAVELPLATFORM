

import mongoose from "mongoose";

import Booking from "../../models/booking.model.js";
import Payment from "../../models/payment.model.js";
import AppError from "../../utils/AppError.js";

const simulatePayment = async (guestId, bookingId, outcome) => {
    if (
        !mongoose.isValidObjectId(guestId) ||
        !mongoose.isValidObjectId(bookingId)
    ) {
        throw new AppError("Invalid customer or booking ID.", 400);
    }

    if (!["success", "failure"].includes(outcome)) {
        throw new AppError(
            "Invalid payment outcome. Choose success or failure.",
            400
        );
    }

    const session = await mongoose.startSession();

    let result;

    try {
        await session.withTransaction(async () => {
            const booking = await Booking.findOne({
                _id: bookingId,
                guest: guestId
            }).session(session);

            if (!booking) {
                throw new AppError("Booking not found.", 404);
            }

            if (booking.status !== "pending") {
                throw new AppError(
                    "Payment can only be simulated for pending bookings.",
                    409
                );
            }

            const amount = booking.totalPrice;

            if (!Number.isFinite(amount) || amount <= 0) {
                throw new AppError(
                    "Invalid booking amount. Payment cannot be processed.",
                    400
                );
            }

            const paymentStatus =
                outcome === "success" ? "successful" : "failed";

            const [payment] = await Payment.create(
                [
                    {
                        booking: booking._id,
                        guest: guestId,
                        amount,
                        currency: booking.currency || "INR",
                        paymentMethod: "demo",
                        status: paymentStatus,
                        description:
                            outcome === "success"
                                ? "Simulated payment successful. No real money charged."
                                : "Simulated payment failed. No real money charged."
                    }
                ],
                { session }
            );

            let updatedBooking = booking;

            if (outcome === "success") {
                updatedBooking = await Booking.findOneAndUpdate(
                    {
                        _id: booking._id,
                        guest: guestId,
                        status: "pending"
                    },
                    {
                        $set: {
                            status: "confirmed"
                        }
                    },
                    {
                        returnDocument: "after",
                        runValidators: true,
                        session
                    }
                );

                if (!updatedBooking) {
                    throw new AppError(
                        "Booking could not be confirmed. Please try again.",
                        409
                    );
                }
            }

            result = {
                payment,
                booking: updatedBooking
            };
        });
    } finally {
        await session.endSession();
    }

    return result;
};

export default simulatePayment;
