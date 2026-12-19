
import archiveMyAccommodation from "../../../services/host/accomodation/archiveMyAccommodation.service.js";

export const archiveMyAccommodationController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await archiveMyAccommodation(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation archived successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
