
import archiveDestination from "../../../services/admin/archiveDestination.service.js";

export const archiveDestinationController = async (
    req,
    res,
    next
) => {
    try {
        const destination = await archiveDestination(
            req.params.id,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Destination archived successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
