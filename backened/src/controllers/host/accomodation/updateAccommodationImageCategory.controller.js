
import updateAccommodationImageCategory from "../../../services/host/accomodation/updateAccommodationImageCategory.service.js";

export const updateAccommodationImageCategoryController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await updateAccommodationImageCategory(
            req.params.id,
            req.params.imageId,
            req.userId,
            req.body.category
        );

        return res.status(200).json({
            success: true,
            message: "Image category updated successfully.",
            images: accommodation.images
        });

    } catch (error) {
        return next(error);
    }
};
