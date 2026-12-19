import User from "../../../../models/user.model.js";
import AppError from "../../../../utils/AppError.js";
import {
    comparePassword,
    hashPassword
} from "../../../../utils/password.js";

const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId).select("+password");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const isPasswordCorrect = await comparePassword(
        currentPassword,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new AppError("Current password is incorrect", 401);
    }

    user.password = await hashPassword(newPassword);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    user.passwordChangedAt = new Date();

    await user.save();

    return true;
};

export default changePassword;