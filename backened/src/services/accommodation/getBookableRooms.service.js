

import mongoose from "mongoose";

import Accommodation from "../../models/accommodation.model.js";
import Room from "../../models/room.model.js";
import RoomPricing from "../../models/roomPricing.model.js";

import AppError from "../../utils/AppError.js";

const getBookableRooms = async (accommodationId, guests) => {
    if (!mongoose.isValidObjectId(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        status: "published"
    })
        .select("_id host guestCapacity")
        .lean();

    if (!accommodation) {
        throw new AppError(
            "Accommodation not found or unavailable.",
            404
        );
    }

    const guestCount = Number(guests);

    if (
        guests !== undefined &&
        (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 100)
    ) {
        throw new AppError("Invalid guest count.", 400);
    }

    const roomFilter = {
        accommodation: accommodation._id,
        host: accommodation.host,
        status: "active"
    };

    if (guests !== undefined) {
        roomFilter.maxGuests = {
            $gte: guestCount
        };
    }

    const rooms = await Room.find(roomFilter)
        .select(
            "_id name roomType description totalUnits maxGuests bedrooms beds bathrooms amenities images"
        )
        .lean();

    if (rooms.length === 0) {
        return {
            accommodationId: accommodation._id,
            rooms: []
        };
    }

    const roomIds = rooms.map((room) => room._id);

    const pricings = await RoomPricing.find({
        room: { $in: roomIds }
    })
        .select("room basePrice weekendPrice currency")
        .lean();

    const pricingByRoom = new Map(
        pricings.map((pricing) => [
            pricing.room.toString(),
            pricing
        ])
    );

    const bookableRooms = rooms
        .filter((room) => pricingByRoom.has(room._id.toString()))
        .map((room) => {
            const pricing = pricingByRoom.get(
                room._id.toString()
            );

            const coverImage =
                room.images?.find((image) => image.isCover) ||
                room.images?.[0];

            return {
                id: room._id,
                name: room.name,
                roomType: room.roomType,
                description: room.description,
                totalUnits: room.totalUnits,
                maxGuests: room.maxGuests,
                bedrooms: room.bedrooms,
                beds: room.beds,
                bathrooms: room.bathrooms,
                amenities: room.amenities,
                image: coverImage?.url || null,
                pricing: {
                    basePrice: pricing.basePrice,
                    weekendPrice: pricing.weekendPrice,
                    currency: pricing.currency
                }
            };
        });

    return {
        accommodationId: accommodation._id,
        rooms: bookableRooms
    };
};

export default getBookableRooms;
