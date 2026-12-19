
import submitAccommodationForReview from "../../../services/host/accomodation/submitAccommodationForReview.service.js";

export const submitAccommodationForReviewController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await submitAccommodationForReview(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation submitted for admin review successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
