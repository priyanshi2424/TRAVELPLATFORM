
import {
    registerUser,
    loginUser,
    sanitizeUser
} from "../services/auth.service.js";
import mongoose from "mongoose";

import { verifyToken } from "../utils/jwt.js";
import User from "../models/user.model.js";

// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000
};

// Cookie clearing configuration
const clearCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

const invalidTokenErrors = [
    "TokenExpiredError",
    "JsonWebTokenError",
    "NotBeforeError"
];

// Registration controller
export const register = async (req, res, next) => {
    try {
        const result = await registerUser(req.body);

        res.cookie("token", result.token, cookieOptions);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: result.user
        });

    } catch (error) {
        return next(error);
    }
};

// Login controller
export const login = async (req, res, next) => {
    try {
        const result = await loginUser(req.body);

        res.cookie("token", result.token, cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: result.user
        });

    } catch (error) {
        return next(error);
    }
};

// Logout controller

export const logout = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (token) {
            let decoded;

            try {
                decoded = verifyToken(token);
            } catch (error) {
                if (!invalidTokenErrors.includes(error.name)) {
                    return next(error);
                }
            }

            if (decoded) {
                if (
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
                    res.clearCookie("token", clearCookieOptions);

                    return res.status(200).json({
                        success: true,
                        message: "Logout successful"
                    });
                }

                const currentTokenVersion =
                    decoded.tokenVersion ?? 0;

                const versionCondition =
                    currentTokenVersion === 0
                        ? {
                            $or: [
                                { tokenVersion: 0 },
                                { tokenVersion: { $exists: false } }
                            ]
                        }
                        : {
                            tokenVersion: currentTokenVersion
                        };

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
            }
        }

        res.clearCookie("token", clearCookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        return next(error);
    }
};


// Get the currently authenticated user
export const getCurrentUser = async (req, res, next) => {
    try {
        const user = sanitizeUser(req.user);

        return res.status(200).json({
            success: true,
            message: "Authenticated user retrieved successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};