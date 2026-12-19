
import deleteRoomImage from "../../../services/host/room/deleteRoomImage.service.js";

export const deleteRoomImageController = async (
    req,
    res,
    next
) => {
    try {
        const room = await deleteRoomImage(
            req.params.roomId,
            req.params.imageId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Room image deleted successfully.",
            images: room.images
        });
    } catch (error) {
        return next(error);
    }
};
