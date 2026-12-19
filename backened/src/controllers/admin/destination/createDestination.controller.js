
import createDestination from "../../../services/admin/createDestination.service.js";

export const createDestinationController = async (req, res, next) => {
    try {
        const destination = await createDestination(
            req.body,
            req.userId
        );

        return res.status(201).json({
            success: true,
            message: "Destination created successfully.",
            destination
        });

    } catch (error) {
        return next(error);
    }
};
