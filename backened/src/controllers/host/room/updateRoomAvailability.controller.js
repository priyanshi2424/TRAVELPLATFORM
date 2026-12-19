
import updateRoomAvailability from "../../../services/host/room/updateRoomAvailability.service.js";

export const updateRoomAvailabilityController = async (req, res, next) => {
    try {
        const availability = await updateRoomAvailability(
            req.params.roomId,
            req.userId,
            req.params.date,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Room availability updated successfully.",
            availability
        });
    } catch (error) {
        return next(error);
    }
};
