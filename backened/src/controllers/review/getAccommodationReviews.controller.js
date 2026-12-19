import getAccommodationReviews from "../../services/review/getAccommodationReviews.service.js";

export const getAccommodationReviewsController = async (
    req,
    res,
    next
) => {
    try {
        const result = await getAccommodationReviews(
            req.params.accommodationId,
            req.query
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation reviews retrieved successfully.",
            ...result
        });
    } catch (error) {
        return next(error);
    }
};