import getProfile from "../../../services/user/profile/getProfile.service.js";

export const getProfileController = async (req, res, next) => {
    try {
        const user = await getProfile(req.userId);

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};