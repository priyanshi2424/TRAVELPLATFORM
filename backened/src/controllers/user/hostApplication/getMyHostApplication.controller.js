
import getMyHostApplication from "../../../services/user/hostApplication/getMyHostApplication.service.js";

export const getMyHostApplicationController = async (req, res, next) => {
    try {
        const application = await getMyHostApplication(req.userId);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "You have not submitted a host application."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Host application fetched successfully.",
            application
        });
    } catch (error) {
        return next(error);
    }
};
