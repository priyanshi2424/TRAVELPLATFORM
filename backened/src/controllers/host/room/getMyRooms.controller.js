
import getMyRooms from "../../../services/host/room/getMyRooms.service.js";

export const getMyRoomsController = async (req, res, next) => {
    try {
        const page = Number(req.validatedQuery.page);
        const limit = Number(req.validatedQuery.limit);

        const result = await getMyRooms(
            req.params.accommodationId,
            req.userId,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            message: "Your rooms fetched successfully.",
            ...result
        });

    } catch (error) {
        return next(error);
    }
};
