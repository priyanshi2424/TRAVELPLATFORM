
import Destination from "../../models/destination.model.js";
import AppError from "../../utils/AppError.js";

const getDestinationBySlug = async (slug) => {
    const destination = await Destination.findOne({
        slug,
        status: "published"
    })
        .select(
            "name slug country state city shortDescription description images location bestTimeToVisit tags isFeatured createdAt"
        )
        .lean();

    if (!destination) {
        throw new AppError(
            "Destination not found.",
            404
        );
    }

    return destination;
};

export default getDestinationBySlug;
