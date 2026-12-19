import rejectAccommodation from "../../../services/admin/accomodation/rejectAccommodation.service.js";
export const rejectAccommodationController = async (req, res, next) => {
    try {
        const accommodation = await rejectAccommodation(
            req.params.accommodationId,
            req.userId,
            req.body.reason
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation rejected successfully.",
            accommodation
        });
    } catch (error) {
        return next(error);
    }
};