
import mongoose from "mongoose";

import User from "../../../models/user.model.js";
import { verifyToken } from "../../../utils/jwt.js";

const invalidTokenErrors = [
    "TokenExpiredError",
    "JsonWebTokenError",
    "NotBeforeError"
];

const logoutUser = async (token) => {

    // No cookie means there is no session to revoke
    if (!token) {
        return;
    }

    let decoded;

    try {
        decoded = verifyToken(token);
    } catch (error) {

        // Expired or invalid tokens cannot represent an active session
        if (invalidTokenErrors.includes(error.name)) {
            return;
        }

        throw error;
    }

    // Validate JWT payload
    if (
        !decoded ||
        typeof decoded.userId !== "string" ||
        !mongoose.isValidObjectId(decoded.userId) ||
        (
            decoded.tokenVersion !== undefined &&
            (
                !Number.isInteger(decoded.tokenVersion) ||
                decoded.tokenVersion < 0
            )
        )
    ) {
        return;
    }

    const currentTokenVersion = decoded.tokenVersion ?? 0;

    // Support older users whose tokenVersion field does not exist
    const versionCondition = currentTokenVersion === 0
        ? {
            $or: [
                { tokenVersion: 0 },
                { tokenVersion: { $exists: false } }
            ]
        }
        : {
            tokenVersion: currentTokenVersion
        };

    // Revoke the current token version
    await User.updateOne(
        {
            _id: decoded.userId,
            ...versionCondition
        },
        {
            $inc: {
                tokenVersion: 1
            }
        }
    );
};

export default logoutUser;
