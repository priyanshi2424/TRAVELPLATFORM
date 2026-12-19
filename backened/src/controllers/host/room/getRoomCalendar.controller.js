
import getRoomCalendar from "../../../services/host/room/getRoomCalendar.service.js";

export const getRoomCalendarController = async (req, res, next) => {
    try {
        const calendar = await getRoomCalendar(
            req.params.roomId,
            req.userId,
            req.validatedQuery.month
        );

        return res.status(200).json({
            success: true,
            message: "Room calendar fetched successfully.",
            ...calendar
        });
    } catch (error) {
        return next(error);
    }
};
