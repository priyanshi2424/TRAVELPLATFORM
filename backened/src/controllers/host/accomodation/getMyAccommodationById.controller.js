
import getMyAccommodationById from "../../../services/host/getMyAccommodationById.service.js";
export const getMyAccommodationByIdController = async (req, res, next) => {
    try {
        const accommodation = await getMyAccommodationById(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation fetched successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
