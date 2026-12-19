
import Accommodation from "../../models/accommodation.model.js";
import Destination from "../../models/destination.model.js";
import Room from "../../models/room.model.js";
import RoomPricing from "../../models/roomPricing.model.js";
import RoomAvailability from "../../models/roomAvailability.model.js";

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const formatPropertyType = (value) => {
    return value
        .split("_")
        .map((word) =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");
};

// Generate every occupied night.
// Checkout date is excluded from the stay.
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

const getNightlyPrice = (date, pricing, availability) => {
    // A configured date-specific price takes priority.
    if (
        availability?.customPrice !== null &&
        availability?.customPrice !== undefined
    ) {
        return availability.customPrice;
    }

    const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();

    // Saturday = 6, Sunday = 0.
    if (day === 0 || day === 6) {
        return pricing.weekendPrice;
    }

    return pricing.basePrice;
};

const getEmptyResult = (page, limit) => ({
    accommodations: [],
    pagination: {
        currentPage: page,
        totalPages: 0,
        totalAccommodations: 0,
        limit,
        hasNextPage: false,
        hasPreviousPage: false
    }
});

const searchAccommodations = async (query) => {
    const page = Number(query.page);
    const limit = Number(query.limit);
    const skip = (page - 1) * limit;

    const hasDates = Boolean(query.checkIn && query.checkOut);

    const stayDates = hasDates
        ? getStayDates(query.checkIn, query.checkOut)
        : [];

    const numberOfNights = stayDates.length;

    const filter = {
        status: "published"
    };

    // Search accommodation and destination locations.
    if (query.destination) {
        const searchRegex = new RegExp(
            escapeRegex(query.destination),
            "i"
        );

        const matchingDestinations = await Destination.find({
            status: "published",
            $or: [
                { name: searchRegex },
                { city: searchRegex },
                { state: searchRegex },
                { country: searchRegex }
            ]
        }).select("_id").lean();

        const destinationIds = matchingDestinations.map(
            (destination) => destination._id
        );

        filter.$or = [
            { name: searchRegex },
            { "address.city": searchRegex },
            { "address.state": searchRegex },
            { "address.country": searchRegex }
        ];

        if (destinationIds.length > 0) {
            filter.$or.push({
                destination: { $in: destinationIds }
            });
        }
    }

    // Filter property types.
    if (query.propertyType) {
        const propertyTypes = query.propertyType
            .split(",")
            .map((type) => type.trim().toLowerCase())
            .filter(Boolean);

        filter.propertyType = {
            $in: propertyTypes
        };
    }

    // Fetch published accommodations.
    const accommodations = await Accommodation.find(filter)
        .select(
            "name slug propertyType summary guestCapacity address images amenities destination createdAt"
        )
        .sort({ createdAt: -1 })
        .lean();

    if (accommodations.length === 0) {
        return getEmptyResult(page, limit);
    }

    const accommodationIds = accommodations.map(
        (accommodation) => accommodation._id
    );

    // Find active rooms with sufficient guest capacity.
    const roomFilter = {
        accommodation: { $in: accommodationIds },
        status: "active"
    };

    if (query.guests) {
        roomFilter.maxGuests = {
            $gte: Number(query.guests)
        };
    }

    const rooms = await Room.find(roomFilter)
        .select(
            "_id accommodation maxGuests totalUnits amenities status"
        )
        .lean();

    if (rooms.length === 0) {
        return getEmptyResult(page, limit);
    }

    const roomIds = rooms.map((room) => room._id);

    // Fetch pricing for active rooms.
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

    // Fetch date-wise availability only when dates are supplied.
    let availabilityByRoomDate = new Map();

    if (hasDates) {
        const availabilityRecords = await RoomAvailability.find({
            room: { $in: roomIds },
            date: {
                $gte: query.checkIn,
                $lt: query.checkOut
            }
        })
            .select(
                "room date blocked availableUnits reservedUnits customPrice"
            )
            .lean();

        availabilityByRoomDate = new Map(
            availabilityRecords.map((record) => [
                `${record.room.toString()}_${record.date}`,
                record
            ])
        );
    }

    const roomsByAccommodation = new Map();

    for (const room of rooms) {
        const roomId = room._id.toString();

        const pricing = pricingByRoom.get(roomId);

        // Do not show rooms without configured pricing.
        if (!pricing) {
            continue;
        }

        let roomPrice = pricing.basePrice;
        let totalPrice = null;
        let nightlyPrices = [];
        let minimumAvailableUnits = room.totalUnits;

        if (hasDates) {
            let isAvailableForEntireStay = true;
            totalPrice = 0;

            for (const date of stayDates) {
                const availability = availabilityByRoomDate.get(
                    `${roomId}_${date}`
                );

                // Missing date records use the room's default inventory.
                const configuredAvailableUnits = availability
                    ? availability.availableUnits
                    : room.totalUnits;

                // Older records without reservedUnits are treated as zero.
                const reservedUnits = availability?.reservedUnits ?? 0;

                // Only unreserved units can be booked.
                const availableUnits = Math.max(
                    0,
                    configuredAvailableUnits - reservedUnits
                );

                if (
                    (availability && availability.blocked) ||
                    availableUnits <= 0
                ) {
                    isAvailableForEntireStay = false;
                    break;
                }

                minimumAvailableUnits = Math.min(
                    minimumAvailableUnits,
                    availableUnits
                );

                const nightlyPrice = getNightlyPrice(
                    date,
                    pricing,
                    availability
                );

                nightlyPrices.push({
                    date,
                    price: nightlyPrice
                });

                totalPrice += nightlyPrice;
            }

            // A room must be available on every occupied night.
            if (!isAvailableForEntireStay) {
                continue;
            }

            // Average nightly price preserves existing card compatibility.
            roomPrice = totalPrice / numberOfNights;
        }

        // Apply price filters to the average nightly price.
        if (
            query.minPrice !== undefined &&
            roomPrice < Number(query.minPrice)
        ) {
            continue;
        }

        if (
            query.maxPrice !== undefined &&
            roomPrice > Number(query.maxPrice)
        ) {
            continue;
        }

        const accommodationId = room.accommodation.toString();

        if (!roomsByAccommodation.has(accommodationId)) {
            roomsByAccommodation.set(accommodationId, []);
        }

        roomsByAccommodation.get(accommodationId).push({
            room,
            price: roomPrice,
            totalPrice,
            nightlyPrices,
            currency: pricing.currency,
            availableUnits: minimumAvailableUnits
        });
    }

    // Build public accommodation cards.
    let results = [];

    for (const accommodation of accommodations) {
        const matchingRooms = roomsByAccommodation.get(
            accommodation._id.toString()
        );

        if (!matchingRooms || matchingRooms.length === 0) {
            continue;
        }

        const roomAmenities = matchingRooms.flatMap(
            ({ room }) => room.amenities || []
        );

        const amenities = [
            ...new Set([
                ...(accommodation.amenities || []),
                ...roomAmenities
            ])
        ];

        // Every selected amenity must be available.
        if (query.amenities) {
            const selectedAmenities = query.amenities
                .split(",")
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean);

            const availableAmenities = amenities.map(
                (item) => item.toLowerCase()
            );

            const hasAllAmenities = selectedAmenities.every(
                (item) => availableAmenities.includes(item)
            );

            if (!hasAllAmenities) {
                continue;
            }
        }

        // Select the room with the lowest average nightly price.
        const cheapestRoom = matchingRooms.reduce(
            (lowest, current) =>
                current.price < lowest.price ? current : lowest
        );

        const lowestPrice = cheapestRoom.price;

        const coverImage =
            accommodation.images.find((image) => image.isCover) ||
            accommodation.images[0];

        const city = accommodation.address.city;
        const state = accommodation.address.state;

        const result = {
            id: accommodation._id,
            name: accommodation.name,
            slug: accommodation.slug,
            location: [city, state].filter(Boolean).join(", "),
            city,
            type: formatPropertyType(accommodation.propertyType),
            price: lowestPrice,
            maxGuests: Math.max(
                ...matchingRooms.map(
                    (item) => item.room.maxGuests
                )
            ),
            amenities,
            image: coverImage?.url || null
        };

        // Add stay-specific pricing details only for date searches.
        if (hasDates) {
            result.totalPrice = cheapestRoom.totalPrice;
            result.nights = numberOfNights;
            result.currency = cheapestRoom.currency;
            result.availableUnits = cheapestRoom.availableUnits;
            result.nightlyPrices = cheapestRoom.nightlyPrices;
        }

        results.push(result);
    }

    // Sorting.
    if (query.sortBy === "price_low") {
        results.sort((a, b) => a.price - b.price);
    } else if (query.sortBy === "price_high") {
        results.sort((a, b) => b.price - a.price);
    }

    // Pagination after all filters.
    const totalAccommodations = results.length;

    const paginatedResults = results.slice(
        skip,
        skip + limit
    );

    return {
        accommodations: paginatedResults,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalAccommodations / limit),
            totalAccommodations,
            limit,
            hasNextPage: page * limit < totalAccommodations,
            hasPreviousPage: page > 1
        }
    };
};

export default searchAccommodations;
