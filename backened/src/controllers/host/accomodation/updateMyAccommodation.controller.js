
import updateMyAccommodation from "../../../services/host/accomodation/updateMyAccommodation.service.js";

export const updateMyAccommodationController = async (req, res, next) => {
    try {
        const accommodation = await updateMyAccommodation(
            req.params.id,
            req.userId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation updated successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
