
import archiveMyRoom from "../../../services/host/room/archiveMyRoom.service.js";

export const archiveMyRoomController = async (req, res, next) => {
    try {
        const room = await archiveMyRoom(
            req.params.roomId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Room archived successfully.",
            room
        });
    } catch (error) {
        return next(error);
    }
};
