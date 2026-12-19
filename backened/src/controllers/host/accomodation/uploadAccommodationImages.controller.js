import uploadAccommodationImages from "../../../services/host/accomodation/uploadAccommodationImages.service.js";

export const uploadAccommodationImagesController = async (
    req,
    res,
    next
) => {
    try {
        const accommodation = await uploadAccommodationImages(
            req.params.id,
            req.userId,
            req.files
        );

        return res.status(200).json({
            success: true,
            message: "Accommodation images uploaded successfully.",
            images: accommodation.images
        });

    } catch (error) {
        return next(error);
    }
};