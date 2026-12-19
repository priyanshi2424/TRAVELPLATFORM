
import getUserById from "../../../services/user/account/getUserById.service.js";

export const getUserByIdController = async (req, res, next) => {
    try {
        const user = await getUserById(req.params.id);

        return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};
