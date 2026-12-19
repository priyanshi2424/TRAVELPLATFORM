
import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";
import { comparePassword } from "../../../utils/password.js";
import { generateToken } from "../../../utils/jwt.js";
import sanitizeUser from "../../../utils/sanitizeUser.js";

const loginUser = async (email, password) => {
    // Find user and explicitly include the password hash
    const user = await User.findOne({ email }).select("+password");

    // Use the same error for both cases to prevent email enumeration
    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isPasswordCorrect = await comparePassword(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new AppError("Invalid email or password", 401);
    }

    // Prevent suspended or deactivated accounts from logging in
    if (user.status !== "active") {
        throw new AppError("Your account is not active", 403);
    }

    user.lastLoginAt = new Date();
    await user.save();

    // Include tokenVersion for session invalidation
    const token = generateToken(
        user._id.toString(),
        user.tokenVersion ?? 0
    );

    return {
        user: sanitizeUser(user),
        token
    };
};

export default loginUser;
