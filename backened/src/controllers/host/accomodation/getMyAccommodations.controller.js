
import getMyAccommodations from "../../../services/host/accomodation/getMyAccommodations.service.js";

export const getMyAccommodationsController = async (req, res, next) => {
    try {
        const page = Number(req.validatedQuery.page);
        const limit = Number(req.validatedQuery.limit);

        const result = await getMyAccommodations(
            req.userId,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            message: "Your accommodations fetched successfully.",
            ...result
        });

    } catch (error) {
        return next(error);
    }
};
