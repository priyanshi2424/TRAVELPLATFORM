
import getDestinationBySlug from "../../services/destination/getDestinationBySlug.service.js";

export const getDestinationBySlugController = async (
    req,
    res,
    next
) => {
    try {
        const destination = await getDestinationBySlug(
            req.params.slug
        );

        return res.status(200).json({
            success: true,
            message: "Destination fetched successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
