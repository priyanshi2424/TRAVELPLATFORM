
import getBookableRooms from "../../services/accommodation/getBookableRooms.service.js";

export const getBookableRoomsController = async (req, res, next) => {
    try {
        const { accommodationId } = req.params;
        const { guests } = req.query;

        const result = await getBookableRooms(
            accommodationId,
            guests
        );

        return res.status(200).json({
            success: true,
            message: "Bookable rooms fetched successfully.",
            ...result
        });
    } catch (error) {
        return next(error);
    }
};
