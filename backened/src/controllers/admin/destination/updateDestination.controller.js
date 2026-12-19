
import updateDestination from "../../../services/admin/updateDestination.service.js";

export const updateDestinationController = async (
    req,
    res,
    next
) => {
    try {
        const destination = await updateDestination(
            req.params.id,
            req.body,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Destination updated successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
