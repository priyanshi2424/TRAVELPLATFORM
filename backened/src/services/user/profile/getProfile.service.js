
import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";
import sanitizeUser from "../../../utils/sanitizeUser.js";
const getProfile = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

export default getProfile;
