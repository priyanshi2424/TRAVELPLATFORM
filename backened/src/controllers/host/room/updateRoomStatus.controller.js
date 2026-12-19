import updateRoomStatus from "../../../services/host/room/updateRoomStatus.service.js";

export const updateRoomStatusController = async (req, res, next) => {
    try {
        const room = await updateRoomStatus(
            req.params.roomId,
            req.userId,
            req.body.status
        );

        return res.status(200).json({
            success: true,
            message: "Room status updated successfully.",
            room
        });
    } catch (error) {
        return next(error);
    }
};