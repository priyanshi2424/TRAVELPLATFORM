import updateReview from "../../services/review/updateReview.service.js";

export const updateReviewController = async (req, res, next) => {
    try {
        const review = await updateReview(
            req.userId,
            req.params.reviewId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Review updated successfully.",
            review
        });
    } catch (error) {
        return next(error);
    }
};
