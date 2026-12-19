
import updateMyRoom from "../../../services/host/room/updateMyRoom.service.js";

export const updateMyRoomController = async (req, res, next) => {
    try {
        const room = await updateMyRoom(
            req.params.roomId,
            req.userId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Room updated successfully.",
            room
        });
    } catch (error) {
        return next(error);
    }
};
