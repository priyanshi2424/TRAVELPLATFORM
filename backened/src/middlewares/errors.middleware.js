

import AppError from "../utils/AppError.js";

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let error = err;

    // MongoDB duplicate key error
    if (error.code === 11000) {
        error = new AppError(
            "A record with this information already exists.",
            409
        );
    }

    // Mongoose validation error
    else if (error.name === "ValidationError") {
        error = new AppError(
            "Database validation failed.",
            400
        );
    }

    // Mongoose invalid ObjectId error
    else if (error.name === "CastError") {
        error = new AppError(
            "Invalid resource identifier.",
            400
        );
    }

    // Unexpected errors
    if (!(error instanceof AppError)) {
        console.error("Unexpected server error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    return res.status(error.statusCode).json({
        success: false,
        message: error.message
    });
};
