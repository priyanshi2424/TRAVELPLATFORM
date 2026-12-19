
import approveHostApplication from "../../../services/admin/approveHostApplication.service.js";
export const approveHostApplicationController = async (req, res, next) => {
    try {
        const application = await approveHostApplication(
            req.params.applicationId,
            req.userId
        );

        return res.status(200).json({
            success: true,
            message: "Host application approved successfully.",
            application
        });
    } catch (error) {
        return next(error);
    }
};

