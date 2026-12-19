import createReview from "../../services/review/createReview.service.js";

export const createReviewController = async (req, res, next) => {
    try {
        const review = await createReview(req.userId, req.body);

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully.",
            review
        });
    } catch (error) {
        return next(error);
    }
};
