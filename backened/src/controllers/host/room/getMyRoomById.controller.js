
import getMyRoomById from "../../../services/host/room/getMyRoomById.service.js";

export const getMyRoomByIdController = async (req, res, next) => {
    try {
        const room = await getMyRoomById(
            req.params.roomId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Room details fetched successfully.",
            room
        });
    } catch (error) {
        return next(error);
    }
};
