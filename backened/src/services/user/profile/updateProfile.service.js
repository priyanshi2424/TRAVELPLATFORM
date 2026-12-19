import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";
import sanitizeUser from "../../../utils/sanitizeUser.js";

const updateProfile = async (userId, updateData) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (updateData.name !== undefined) {
        user.name = updateData.name;
    }

    if (updateData.phone !== undefined) {
        user.phone = updateData.phone;
    }

    if (updateData.avatar !== undefined) {
        user.avatar = updateData.avatar;
    }

    if (updateData.preferences !== undefined) {
        user.preferences = {
            ...user.preferences.toObject(),
            ...updateData.preferences
        };
    }

    await user.save();

    return sanitizeUser(user);
};

export default updateProfile;