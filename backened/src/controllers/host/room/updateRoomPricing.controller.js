
import updateRoomPricing from "../../../services/host/room/updateRoomPricing.service.js";

export const updateRoomPricingController = async (req, res, next) => {
    try {
        const pricing = await updateRoomPricing(
            req.params.roomId,
            req.userId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Room pricing updated successfully.",
            pricing
        });
    } catch (error) {
        return next(error);
    }
};

