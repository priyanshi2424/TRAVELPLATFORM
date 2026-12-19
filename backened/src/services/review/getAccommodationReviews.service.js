
import mongoose from "mongoose";

import Review from "../../models/review.model.js";
import Accommodation from "../../models/accommodation.model.js";
import AppError from "../../utils/AppError.js";

const getAccommodationReviews = async (
    accommodationId,
    query = {}
) => {
    if (!mongoose.Types.ObjectId.isValid(accommodationId)) {
        throw new AppError("Invalid accommodation ID.", 400);
    }

    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 50
    ) {
        throw new AppError("Invalid pagination values.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        status: "published"
    }).select("_id");

    if (!accommodation) {
        throw new AppError("Published accommodation not found.", 404);
    }

    const filter = {
        accommodation: accommodationId
    };

    const skip = (page - 1) * limit;

    const [reviews, total, ratingSummary] = await Promise.all([
        Review.find(filter)
            .populate("guest", "name avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Review.countDocuments(filter),

        Review.aggregate([
            {
                $match: {
                    accommodation: new mongoose.Types.ObjectId(
                        accommodationId
                    )
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 },
                    fiveStars: {
                        $sum: {
                            $cond: [{ $eq: ["$rating", 5] }, 1, 0]
                        }
                    },
                    fourStars: {
                        $sum: {
                            $cond: [{ $eq: ["$rating", 4] }, 1, 0]
                        }
                    },
                    threeStars: {
                        $sum: {
                            $cond: [{ $eq: ["$rating", 3] }, 1, 0]
                        }
                    },
                    twoStars: {
                        $sum: {
                            $cond: [{ $eq: ["$rating", 2] }, 1, 0]
                        }
                    },
                    oneStar: {
                        $sum: {
                            $cond: [{ $eq: ["$rating", 1] }, 1, 0]
                        }
                    }
                }
            }
        ])
    ]);

    const summary = ratingSummary[0] || {
        averageRating: 0,
        totalReviews: 0,
        fiveStars: 0,
        fourStars: 0,
        threeStars: 0,
        twoStars: 0,
        oneStar: 0
    };

    return {
        reviews,
        summary: {
            ...summary,
            averageRating: Number(summary.averageRating.toFixed(1))
        },
        pagination: {
            currentPage: page,
            pageSize: limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export default getAccommodationReviews;
