
import setAccommodationCoverImage from "../../../services/host/accomodation/setAccommodationCoverImage.service.js";

export const setAccommodationCoverImageController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await setAccommodationCoverImage(
            req.params.id,
            req.params.imageId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Cover image updated successfully.",
            images: accommodation.images
        });

    } catch (error) {
        return next(error);
    }
};
