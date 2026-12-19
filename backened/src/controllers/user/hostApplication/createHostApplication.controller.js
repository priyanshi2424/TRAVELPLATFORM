
import createHostApplication from "../../../services/user/hostApplication/createHostApplication.service.js";

export const createHostApplicationController = async (req, res, next) => {
    try {
        const application = await createHostApplication(
            req.userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Host application submitted successfully.",
            application
        });
    } catch (error) {
        return next(error);
    }
};
