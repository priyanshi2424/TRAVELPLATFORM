import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";
import { hashPassword } from "../../../utils/password.js";
import { generateToken } from "../../../utils/jwt.js";
import sanitizeUser from "../../../utils/sanitizeUser.js";

const registerUser = async ({ name, email, password }) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new AppError("Email is already registered", 409);
    }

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
        if (error.code === 11000) {
            throw new AppError("Email is already registered", 409);
        }

        throw error;
    }

    const token = generateToken(
        user._id.toString(),
        user.tokenVersion ?? 0
    );

    return {
        user: sanitizeUser(user),
        token
    };
};

export default registerUser;
