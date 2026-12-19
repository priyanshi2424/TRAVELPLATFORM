
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import userRouter from "./routes/user.routes.js";
import authRouter from "./routes/auth.routes.js";
import adminRouter from "./routes/admin.routes.js";
import hostRouter from "./routes/host.routes.js";
import destinationRouter from "./routes/destination.routes.js";
import accommodationRouter from "./routes/accommodation.routes.js";
import restaurantRouter from "./routes/restaurant.routes.js";

import AppError from "./utils/AppError.js";
import { errorHandler } from "./middlewares/errors.middleware.js";

const app = express();

// Allowed frontend origins
const allowedOrigins = (
    process.env.FRONTEND_URL || "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// CORS configuration
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(null, false);
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Global middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Travel Platform API is running"
    });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/admin", adminRouter);
app.use("/api/hosts", hostRouter);
app.use("/api/destinations", destinationRouter);
app.use("/api/accommodations", accommodationRouter);
app.use("/api/restaurants", restaurantRouter);

// Handle unknown routes
app.use((req, res, next) => {
    const error = new AppError(
        `Route not found: ${req.method} ${req.originalUrl}`,
        404
    );

    next(error);
});

// Centralized error handler - must remain last
app.use(errorHandler);

export default app;

