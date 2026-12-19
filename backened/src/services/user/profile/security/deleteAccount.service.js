
import User from "../../../../models/user.model.js";
import AppError from "../../../../utils/AppError.js";
import { comparePassword } from "../../../../utils/password.js";

const deleteAccount = async (userId, currentPassword) => {
    // Find the authenticated user and retrieve the password hash
    const user = await User.findById(userId).select("+password");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    // Verify the user's current password
    const isPasswordCorrect = await comparePassword(
        currentPassword,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new AppError("Current password is incorrect", 401);
    }

    // Permanently delete the user's MongoDB document
    await user.deleteOne();

    return true;
};

export default deleteAccount;
