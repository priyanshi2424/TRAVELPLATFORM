
import mongoose from "mongoose";

import Booking from "../../models/booking.model.js";
import Accommodation from "../../models/accommodation.model.js";
import Room from "../../models/room.model.js";
import RoomPricing from "../../models/roomPricing.model.js";
import RoomAvailability from "../../models/roomAvailability.model.js";

import AppError from "../../utils/AppError.js";

// Generate all occupied nights.
// Checkout date is excluded.
const getStayDates = (checkIn, checkOut) => {
    const dates = [];

    const current = new Date(`${checkIn}T00:00:00.000Z`);
    const end = new Date(`${checkOut}T00:00:00.000Z`);

    while (current < end) {
        dates.push(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
    }

    return dates;
};

// Calculate the price for one night.
const getNightlyPrice = (date, pricing, availability) => {
    if (
        availability?.customPrice !== null &&
        availability?.customPrice !== undefined
    ) {
        return availability.customPrice;
    }

    const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();

    if (day === 0 || day === 6) {
        return pricing.weekendPrice;
    }

    return pricing.basePrice;
};

const createBooking = async (guestId, bookingData) => {
    if (!mongoose.isValidObjectId(guestId)) {
        throw new AppError("Invalid customer ID.", 400);
    }

    const {
        accommodationId,
        roomId,
        checkIn,
        checkOut,
        numberOfUnits,
        guests,
        specialRequest = ""
    } = bookingData;

    if (
        !mongoose.isValidObjectId(accommodationId) ||
        !mongoose.isValidObjectId(roomId)
    ) {
        throw new AppError("Invalid accommodation or room ID.", 400);
    }

    const stayDates = getStayDates(checkIn, checkOut);

    if (stayDates.length === 0) {
        throw new AppError("Invalid booking dates.", 400);
    }

    // Bookings cannot start in the past.
    const today = new Date().toISOString().slice(0, 10);

    if (checkIn < today) {
        throw new AppError(
            "Check-in date cannot be in the past.",
            400
        );
    }

    const session = await mongoose.startSession();

    let createdBooking;

    try {
        await session.withTransaction(async () => {
            // 1. Verify the accommodation is published.
            const accommodation = await Accommodation.findOne({
                _id: accommodationId,
                status: "published"
            })
                .session(session)
                .select("_id host guestCapacity");

            if (!accommodation) {
                throw new AppError(
                    "Accommodation not found or not available for booking.",
                    404
                );
            }

            // 2. Verify the room belongs to this accommodation.
            const room = await Room.findOne({
                _id: roomId,
                accommodation: accommodationId,
                host: accommodation.host,
                status: "active"
            })
                .session(session)
                .select("_id host accommodation totalUnits maxGuests status");

            if (!room) {
                throw new AppError(
                    "Selected room is not available for booking.",
                    404
                );
            }

            // 3. Validate requested room quantity.
            if (numberOfUnits > room.totalUnits) {
                throw new AppError(
                    "Requested room quantity exceeds total room inventory.",
                    400
                );
            }

            // 4. Validate guest capacity.
            const maximumGuests = Math.min(
                room.maxGuests * numberOfUnits,
                accommodation.guestCapacity * numberOfUnits
            );

            if (guests > maximumGuests) {
                throw new AppError(
                    `Maximum guest capacity for this booking is ${maximumGuests}.`,
                    400
                );
            }

            // 5. Get room pricing.
            const pricing = await RoomPricing.findOne({
                room: room._id,
                host: room.host
            }).session(session);

            if (!pricing) {
                throw new AppError(
                    "Pricing has not been configured for this room.",
                    409
                );
            }

            const nightlyPrices = [];
            let subtotal = 0;

            // 6. Reserve inventory for every occupied night.
            for (const date of stayDates) {
                // Create a default availability record when missing.
                // Host-configured inventory remains unchanged.
                const availability = await RoomAvailability.findOneAndUpdate(
                    {
                        room: room._id,
                        date
                    },
                    {
                        $setOnInsert: {
                            room: room._id,
                            host: room.host,
                            date,
                            blocked: false,
                            availableUnits: room.totalUnits,
                            reservedUnits: 0,
                            customPrice: null,
                            updatedBy: room.host
                        }
                    },
                    {
                        upsert: true,
                        new: true,
                        session,
                        setDefaultsOnInsert: true
                    }
                );

                // A blocked date cannot be booked.
                if (availability.blocked) {
                    throw new AppError(
                        `The selected room is blocked on ${date}.`,
                        409
                    );
                }

                // Atomically reserve only if enough units remain.
                const updatedAvailability =
                    await RoomAvailability.findOneAndUpdate(
                        {
                            _id: availability._id,
                            room: room._id,
                            date,
                            blocked: false,

                            $expr: {
                                $gte: [
                                    {
                                        $subtract: [
                                            "$availableUnits",
                                            {
                                                $ifNull: [
                                                    "$reservedUnits",
                                                    0
                                                ]
                                            }
                                        ]
                                    },
                                    numberOfUnits
                                ]
                            }
                        },
                        {
                            $inc: {
                                reservedUnits: numberOfUnits
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                if (!updatedAvailability) {
                    throw new AppError(
                        `Not enough rooms are available on ${date}. Please select different dates or a smaller quantity.`,
                        409
                    );
                }

                // Calculate the trusted backend price.
                const pricePerUnit = getNightlyPrice(
                    date,
                    pricing,
                    updatedAvailability
                );

                const nightlyTotal = pricePerUnit * numberOfUnits;

                nightlyPrices.push({
                    date,
                    pricePerUnit,
                    totalPrice: nightlyTotal
                });

                subtotal += nightlyTotal;
            }

            // 7. Create booking inside the same transaction.
            const bookings = await Booking.create(
                [
                    {
                        guest: guestId,
                        host: room.host,
                        accommodation: accommodation._id,
                        room: room._id,

                        checkIn,
                        checkOut,

                        numberOfUnits,
                        guests,

                        nightlyPrices,

                        subtotal,
                        totalPrice: subtotal,

                        currency: pricing.currency,

                        specialRequest,

                        // Payment integration comes in Phase 11.
                        status: "pending"
                    }
                ],
                { session }
            );

            createdBooking = bookings[0];
        });
    } finally {
        await session.endSession();
    }

    return createdBooking;
};

export default createBooking;
