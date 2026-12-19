
import searchAccommodations from "../../services/accommodation/searchAccommodations.service.js";

export const searchAccommodationsController = async (req, res, next) => {
    try {
        const result = await searchAccommodations(req.validatedQuery);

        return res.status(200).json({
            success: true,
            message: "Accommodations fetched successfully.",
            ...result
        });

    } catch (error) {
        return next(error);
    }
};
