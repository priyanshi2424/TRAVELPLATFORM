

import multer from "multer";
import AppError from "../utils/AppError.js";

const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const isValidImageBuffer = (buffer, mimetype) => {
    if (!Buffer.isBuffer(buffer)) {
        return false;
    }

    if (mimetype === "image/jpeg") {
        return (
            buffer.length >= 3 &&
            buffer[0] === 0xFF &&
            buffer[1] === 0xD8 &&
            buffer[2] === 0xFF
        );
    }

    if (mimetype === "image/png") {
        return (
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([
                    0x89, 0x50, 0x4E, 0x47,
                    0x0D, 0x0A, 0x1A, 0x0A
                ])
            )
        );
    }

    if (mimetype === "image/webp") {
        return (
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
};

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5
    },

    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new AppError(
                    "Only JPEG, PNG and WebP images are allowed.",
                    400
                )
            );
        }

        callback(null, true);
    }
});

export const uploadAccommodationImages = (req, res, next) => {
    upload.array("images", 5)(req, res, (error) => {
        if (error) {
            if (error instanceof multer.MulterError) {
                if (error.code === "LIMIT_FILE_SIZE") {
                    return next(
                        new AppError(
                            "Each image must be 5 MB or smaller.",
                            400
                        )
                    );
                }

                if (error.code === "LIMIT_FILE_COUNT") {
                    return next(
                        new AppError(
                            "You can upload a maximum of 5 images per request.",
                            400
                        )
                    );
                }

                return next(
                    new AppError("Image upload limit exceeded.", 400)
                );
            }

            return next(error);
        }

        const files = req.files || [];

        const invalidFile = files.some(
            (file) => !isValidImageBuffer(
                file.buffer,
                file.mimetype
            )
        );

        if (invalidFile) {
            return next(
                new AppError(
                    "One or more files are not valid JPEG, PNG or WebP images.",
                    400
                )
            );
        }

        return next();
    });
};

export const uploadRoomImages = (req, res, next) => {
    upload.array("images", 5)(req, res, (error) => {
        if (error) {
            if (error instanceof multer.MulterError) {
                if (error.code === "LIMIT_FILE_SIZE") {
                    return next(
                        new AppError(
                            "Each room image must be 5 MB or smaller.",
                            400
                        )
                    );
                }

                if (error.code === "LIMIT_FILE_COUNT") {
                    return next(
                        new AppError(
                            "You can upload a maximum of 5 room images per request.",
                            400
                        )
                    );
                }

                return next(
                    new AppError("Room image upload limit exceeded.", 400)
                );
            }

            return next(error);
        }

        const files = req.files || [];

        const invalidFile = files.some(
            (file) => !isValidImageBuffer(
                file.buffer,
                file.mimetype
            )
        );

        if (invalidFile) {
            return next(
                new AppError(
                    "One or more files are not valid JPEG, PNG or WebP images.",
                    400
                )
            );
        }

        return next();
    });
};


