
import setRoomCoverImage from "../../../services/host/room/setRoomCoverImage.service.js";

export const setRoomCoverImageController = async (
    req,
    res,
    next
) => {
    try {
        const room = await setRoomCoverImage(
            req.params.roomId,
            req.params.imageId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Room cover image updated successfully.",
            images: room.images
        });
    } catch (error) {
        return next(error);
    }
};
