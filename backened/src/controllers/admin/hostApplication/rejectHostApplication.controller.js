
import rejectHostApplication from "../../../services/admin/rejectHostApplication.service.js";

export const rejectHostApplicationController = async (req, res, next) => {
    try {
        const application = await rejectHostApplication(
            req.params.applicationId,
            req.userId,
            req.body.rejectionReason
        );

        return res.status(200).json({
            success: true,
            message: "Host application rejected successfully.",
            application
        });
    } catch (error) {
        return next(error);
    }
};
