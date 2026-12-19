
import changePassword from "../../../services/user/profile/security/changePassword.service.js";
import { clearAuthCookieOptions } from "../../../config/cookie.config.js";

export const changePasswordController = async (req, res, next) => {
    try {
        await changePassword(
            req.userId,
            req.body.currentPassword,
            req.body.newPassword
        );

        res.clearCookie("token", clearAuthCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });
    } catch (error) {
        return next(error);
    }
};
