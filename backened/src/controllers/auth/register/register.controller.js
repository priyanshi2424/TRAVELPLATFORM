
import registerUser from "../../../services/auth/register/register.service.js";
import { authCookieOptions } from "../../../config/cookie.config.js";
export const register = async (req, res, next) => {
    try {
        const result = await registerUser(req.body);

        res.cookie("token", result.token, authCookieOptions);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: result.user
        });
    } catch (error) {
        return next(error);
    }
};
