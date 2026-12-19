import getDestinations from "../../../services/admin/getDestinations.service.js";

export const getDestinationsController = async (req, res, next) => {
    try {
        const {
            page,
            limit,
            search,
            status,
            isFeatured
        } = req.validatedQuery;

        const result = await getDestinations({
            page: Number(page),
            limit: Number(limit),
            search,
            status,
            isFeatured: isFeatured === undefined
                ? undefined
                : isFeatured === "true"
        });

        return res.status(200).json({
            success: true,
            message: "Destinations fetched successfully.",
            ...result
        });
    } catch (error) {
        return next(error);
    }
};