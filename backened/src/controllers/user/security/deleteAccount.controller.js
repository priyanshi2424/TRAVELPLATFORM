
import deleteAccount from "../../../services/user/profile/security/deleteAccount.service.js";
import { clearAuthCookieOptions } from "../../../config/cookie.config.js";

export const deleteAccountController = async (req, res, next) => {
    try {
        await deleteAccount(req.userId, req.body.currentPassword);

        res.clearCookie("token", clearAuthCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Account deleted permanently"
        });
    } catch (error) {
        return next(error);
    }
};
