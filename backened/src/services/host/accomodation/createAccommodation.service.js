

import Accommodation from "../../../models/accommodation.model.js";
import Destination from "../../../models/destination.model.js";
import AppError from "../../../utils/AppError.js";

const createAccommodation = async (hostId, accommodationData) => {
    try {
        // Verify destination when one is provided
        if (accommodationData.destination) {
            const destination = await Destination.findOne({
                _id: accommodationData.destination,
                status: "published"
            }).select("_id");

            if (!destination) {
                throw new AppError(
                    "Selected destination not found or unavailable.",
                    404
                );
            }
        }

        // Check whether the slug is already in use
        const existingAccommodation = await Accommodation.findOne({
            slug: accommodationData.slug
        }).select("_id");

        if (existingAccommodation) {
            throw new AppError(
                "An accommodation with this slug already exists.",
                409
            );
        }

        // Create accommodation with trusted ownership
        const accommodation = await Accommodation.create({
            ...accommodationData,
            images: [],
            host: hostId,
            destination: accommodationData.destination ?? null,
            status: "draft"
        });

        return accommodation;

    } catch (error) {
        // Handle duplicate slug race condition
        if (error.code === 11000) {
            throw new AppError(
                "An accommodation with this slug already exists.",
                409
            );
        }

        throw error;
    }
};

export default createAccommodation;
