import express from "express";

import mongoose from "mongoose";
import User from "../../../models/user.model.js";
import AppError from "../../../utils/AppError.js";

const getUserById = async (userId) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid user ID.", 400);
    }

    const user = await User.findOne({
        _id: userId,
        status: "active",
        roles: "host"
    }).select("name avatar createdAt").lean();

    if (!user) {
        throw new AppError("Host profile not found.", 404);
    }

    return {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
        memberSince: user.createdAt
    };
};

export default getUserById;
