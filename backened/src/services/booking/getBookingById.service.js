
import mongoose from "mongoose";

import Booking from "../../models/booking.model.js";
import AppError from "../../utils/AppError.js";

const getBookingById = async (guestId, bookingId) => {
    if (
        !mongoose.isValidObjectId(guestId) ||
        !mongoose.isValidObjectId(bookingId)
    ) {
        throw new AppError("Invalid customer or booking ID.", 400);
    }

    const booking = await Booking.findOne({
        _id: bookingId,
        guest: guestId
    })
        .populate(
            "accommodation",
            "name slug images address checkIn checkOut"
        )
        .populate(
            "room",
            "name roomType bedrooms beds bathrooms"
        )
        .lean();

    if (!booking) {
        throw new AppError("Booking not found.", 404);
    }

    return booking;
};

export default getBookingById;
