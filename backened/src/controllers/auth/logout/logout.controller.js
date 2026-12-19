

import logoutUser from "../../../services/auth/logout/logout.service.js";
import { clearAuthCookieOptions } from "../../../config/cookie.config.js";

export const logout = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        // Revoke the user's session
        await logoutUser(token);

        // Remove the authentication cookie
        res.clearCookie("token", clearAuthCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error) {
        return next(error);
    }
};
