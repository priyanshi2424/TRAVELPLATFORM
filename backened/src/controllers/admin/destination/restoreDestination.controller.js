
import restoreDestination from "../../../services/admin/restoreDestination.service.js";

export const restoreDestinationController = async (
    req,
    res,
    next
) => {
    try {
        const destination = await restoreDestination(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Destination restored successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
