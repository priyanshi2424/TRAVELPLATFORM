import deleteReview from "../../services/review/deleteReview.service.js";

export const deleteReviewController = async (req, res, next) => {
    try {
        await deleteReview(
            req.userId,
            req.params.reviewId
        );

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully."
        });
    } catch (error) {
        return next(error);
    }
};
