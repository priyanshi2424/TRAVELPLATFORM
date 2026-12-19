
import updateRoomImageCategory from "../../../services/host/room/updateRoomImageCategory.service.js";

export const updateRoomImageCategoryController = async (
    req,
    res,
    next
) => {
    try {
        const room = await updateRoomImageCategory(
            req.params.roomId,
            req.params.imageId,
            req.userId,
            req.body.category
        );

        return res.status(200).json({
            success: true,
            message: "Room image category updated successfully.",
            images: room.images
        });
    } catch (error) {
        return next(error);
    }
};
