
import createRoom from "../../../services/host/room/createRoom.service.js";

export const createRoomController = async (req, res, next) => {
    try {
        const room = await createRoom(
            req.params.accommodationId,
            req.userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Room created successfully.",
            room
        });

    } catch (error) {
        return next(error);
    }
};
