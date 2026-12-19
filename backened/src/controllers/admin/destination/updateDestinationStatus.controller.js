
import updateDestinationStatus from "../../../services/admin/updateDestinationStatus.service.js";

export const updateDestinationStatusController = async (
    req,
    res,
    next
) => {
    try {
        const destination = await updateDestinationStatus(
            req.params.id,
            req.body.status,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Destination status updated successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
