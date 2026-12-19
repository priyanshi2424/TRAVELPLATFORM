

import { verifyToken } from "../utils/jwt.js";
import User from "../models/user.model.js";

const invalidTokenErrors = [
    "TokenExpiredError",
    "JsonWebTokenError",
    "NotBeforeError"
];

export const authenticateUser = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login."
        });
    }

    let decoded;

    // Step 1: Verify JWT signature and expiry
    try {
        decoded = verifyToken(token);
    } catch (error) {
        if (invalidTokenErrors.includes(error.name)) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

        return next(error);
    }

    // Step 2: Validate token payload
    if (
    !decoded ||
    typeof decoded.userId !== "string" ||
    !decoded.userId ||
    (
        decoded.tokenVersion !== undefined &&
        (
            !Number.isInteger(decoded.tokenVersion) ||
            decoded.tokenVersion < 0
        )
    )
) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token."
        });
    }

    try {
        // Step 3: Find user in database
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found."
            });
        }

        // Step 4: Check account status
        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        // Step 5: Check whether token was invalidated
        if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please login again."
            });
        }

        // Step 6: Attach authenticated user to request
        req.userId = user._id;
        req.user = user;

        return next();

    } catch (error) {
        return next(error);
    }
};
