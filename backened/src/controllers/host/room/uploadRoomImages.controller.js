
import uploadRoomImages from "../../../services/host/room/uploadRoomImages.service.js";

export const uploadRoomImagesController = async (
    req,
    res,
    next
) => {
    try {
        const room = await uploadRoomImages(
            req.params.roomId,
            req.userId,
            req.files
        );

        return res.status(200).json({
            success: true,
            message: "Room images uploaded successfully.",
            images: room.images
        });
    } catch (error) {
        return next(error);
    }
};

