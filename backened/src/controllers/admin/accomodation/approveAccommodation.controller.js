
import approveAccommodation from "../../../services/admin/accomodation/approveAccommodation.service.js";

export const approveAccommodationController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await approveAccommodation(
            req.params.accommodationId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation approved and published successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
