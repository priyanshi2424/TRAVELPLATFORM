

import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

import {
    hashPassword,
    comparePassword
} from "../utils/password.js";

import { generateToken } from "../utils/jwt.js";

// Return only safe user information
export const sanitizeUser = (user) => {
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        status: user.status,
        avatar: user.avatar,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        emailVerifiedAt: user.emailVerifiedAt,
        phoneVerifiedAt: user.phoneVerifiedAt,
        preferences: user.preferences,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
};

// Register a new user
export const registerUser = async ({ name, email, password }) => {

    // Check whether the email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new AppError(
            "Email is already registered",
            409
        );
    }

    // Hash the password before storing it
    const hashedPassword = await hashPassword(password);

    let user;

    try {
        user = await User.create({
            name,
            email,
            password: hashedPassword,
            roles: ["user"]
        });
    } catch (error) {
        // Handle duplicate email at database level
        if (error.code === 11000) {
            throw new AppError(
                "Email is already registered",
                409
            );
        }

        throw error;
    }

    // Generate JWT using the current token version
    const token = generateToken(
        user._id.toString(),
        user.tokenVersion ?? 0
    );

    return {
        user: sanitizeUser(user),
        token
    };
};

// Login an existing user
export const loginUser = async ({ email, password }) => {

    // Password is excluded by default, so explicitly retrieve it
    const user = await User.findOne({ email })
        .select("+password");

    if (!user) {
        throw new AppError(
            "Invalid email or password",
            401
        );
    }

    // Verify the entered password
    const isPasswordCorrect = await comparePassword(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new AppError(
            "Invalid email or password",
            401
        );
    }

    // Reject suspended or deactivated accounts
    if (user.status !== "active") {
        throw new AppError(
            "Your account is not active",
            403
        );
    }

    // Update last login timestamp
    user.lastLoginAt = new Date();

    await user.save();

    // Generate JWT with the current session version
    const token = generateToken(
        user._id.toString(),
        user.tokenVersion ?? 0
    );

    return {
        user: sanitizeUser(user),
        token
    };
};
