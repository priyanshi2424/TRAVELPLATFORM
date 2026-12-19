
import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

import fetchDestinationImages, {
    trackDestinationImageDownloads
} from "../unsplash/fetchDestinationImages.service.js";

const createDestination = async (destinationData, adminId) => {
    try {
        let images = destinationData.images || [];
        let downloadLocations = [];

        if (images.length === 0) {
            const result = await fetchDestinationImages(destinationData);

            images = result.images;
            downloadLocations = result.downloadLocations;
        }

        const destination = new Destination({
            ...destinationData,
            images,
            createdBy: adminId
        });

        await destination.save();

        // Track selected Unsplash photos only after successful database save.
        await trackDestinationImageDownloads(downloadLocations);

        return destination;
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "A destination with this slug already exists.",
                409
            );
        }

        if (error.name === "ValidationError") {
            throw new AppError(
                "Destination data is invalid.",
                400
            );
        }

        throw error;
    }
};

export default createDestination;
