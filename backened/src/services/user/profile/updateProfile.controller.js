import updateProfile from "../../../services/user/profile/updateProfile.service.js";

export const updateProfileController = async (req, res, next) => {
    try {
        const user = await updateProfile(req.userId, req.body);

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};