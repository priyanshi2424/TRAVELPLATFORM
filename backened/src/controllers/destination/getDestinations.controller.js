
import getDestinations from "../../services/destination/getDestinations.service.js";

export const getDestinationsController = async (req, res, next) => {
    try {
        const result = await getDestinations(req.validatedQuery);

        return res.status(200).json({
            success: true,
            message: "Destinations fetched successfully.",
            ...result
        });

    } catch (error) {
        return next(error);
    }
};
