
import getPendingAccommodations from "../../../services/admin/accomodation/getPendingAccommodations.service.js";

export const getPendingAccommodationsController = async (
    req,
    res,
    next
) => {
    try {
        const page = Number(req.validatedQuery.page);
        const limit = Number(req.validatedQuery.limit);

        const result = await getPendingAccommodations(page, limit);

        return res.status(200).json({
            success: true,
            message: "Pending accommodations fetched successfully.",
            ...result
        });

    } catch (error) {
        return next(error);
    }
};
