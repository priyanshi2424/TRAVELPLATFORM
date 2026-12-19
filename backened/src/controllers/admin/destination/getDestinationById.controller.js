import getDestinationById from "../../../services/admin/getDestinationById.service.js";

export const getDestinationByIdController = async (req, res, next) => {
    try {
        const destination = await getDestinationById(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Destination details fetched successfully.",
            destination
        });
    } catch (error) {
        return next(error);
    }
};