
import loginUser from "../../../controllers/auth/login/login.js";
import { authCookieOptions } from "../../../config/cookie.config.js";

export const login = async (req, res, next) => {
    try {
        const result = await loginUser(req.body);

        res.cookie("token", result.token, authCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: result.user
        });
    } catch (error) {
        return next(error);
    }
};
