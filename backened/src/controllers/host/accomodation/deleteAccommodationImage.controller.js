
import deleteAccommodationImage from "../../../services/host/accomodation/deleteAccommodationImage.service.js";

export const deleteAccommodationImageController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await deleteAccommodationImage(
            req.params.id,
            req.params.imageId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation image deleted successfully.",
            images: accommodation.images
        });

    } catch (error) {
        return next(error);
    }
};
