
import express from "express";

// Validators
import {
    updateProfileSchema,
    changePasswordSchema,
    deleteAccountSchema
} from "../validators/user.validator.js";

import { createHostApplicationSchema } from "../validators/hostApplication.validator.js";

import {
    createBookingSchema,
    bookingIdParamSchema,
    cancelBookingSchema
} from "../validators/booking.validator.js";

import { simulatePaymentSchema } from "../validators/payment.validator.js";

import {
    createReviewSchema,
    updateReviewSchema,
    reviewIdParamSchema
} from "../validators/review.validator.js";

import {
    wishlistAccommodationParamSchema
} from "../validators/wishlist.validator.js";

// Middleware
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

// Profile controllers
import { getProfileController } from "../controllers/user/profile/getProfile.controller.js";
import { updateProfileController } from "../controllers/user/profile/updateProfile.controller.js";

// Security controllers
import { changePasswordController } from "../controllers/user/security/changePassword.controller.js";
import { deleteAccountController } from "../controllers/user/security/deleteAccount.controller.js";

// Host application controllers
import { getMyHostApplicationController } from "../controllers/user/hostApplication/getMyHostApplication.controller.js";
import { createHostApplicationController } from "../controllers/user/hostApplication/createHostApplication.controller.js";

// Booking controllers
import { createBookingController } from "../controllers/user/booking/createBooking.controller.js";
import { getMyBookingsController } from "../controllers/user/booking/getMyBookings.controller.js";
import { cancelBookingController } from "../controllers/user/booking/cancelBooking.controller.js";
import { getBookingByIdController } from "../controllers/user/booking/getBookingById.controller.js";

// Payment controllers
import { simulatePaymentController } from "../controllers/user/payment/simulatePayment.controller.js";
import { getMyPaymentsController } from "../controllers/user/payment/getMyPayments.controller.js";

// Review controllers - corrected directory
import { createReviewController } from "../controllers/review/createReview.controller.js";
import { updateReviewController } from "../controllers/review/updateReview.controller.js";
import { deleteReviewController } from "../controllers/review/deleteReview.controller.js";

// Wishlist controllers
import addWishlistItemController from "../controllers/user/wishlist/addWishlistItem.controller.js";
import removeWishlistItemController from "../controllers/user/wishlist/removeWishlistItem.controller.js";
import getMyWishlistController from "../controllers/user/wishlist/getMyWishlist.controller.js";

const router = express.Router();

// All user routes require authentication.
router.use(authenticateUser);

// ==========================================
// HOST APPLICATION
// ==========================================

router.get(
    "/host-application/me",
    getMyHostApplicationController
);

router.post(
    "/host-application",
    validate(createHostApplicationSchema),
    createHostApplicationController
);

// ==========================================
// USER PROFILE
// ==========================================

router.get(
    "/me",
    getProfileController
);

router.patch(
    "/me",
    validate(updateProfileSchema),
    updateProfileController
);

// ==========================================
// USER SECURITY
// ==========================================

router.patch(
    "/change-password",
    validate(changePasswordSchema),
    changePasswordController
);

router.delete(
    "/me",
    validate(deleteAccountSchema),
    deleteAccountController
);

// ==========================================
// CUSTOMER BOOKINGS
// ==========================================

router.post(
    "/bookings",
    validate(createBookingSchema),
    createBookingController
);

router.get(
    "/bookings",
    getMyBookingsController
);

router.get(
    "/bookings/:bookingId",
    (req, res, next) => {
        const result = bookingIdParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    getBookingByIdController
);

router.patch(
    "/bookings/:bookingId/cancel",
    (req, res, next) => {
        const result = bookingIdParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    validate(cancelBookingSchema),
    cancelBookingController
);

// ==========================================
// SIMULATED PAYMENTS
// ==========================================

router.post(
    "/payments/simulate",
    validate(simulatePaymentSchema),
    simulatePaymentController
);

router.get(
    "/payments",
    getMyPaymentsController
);

// ==========================================
// CUSTOMER REVIEWS
// ==========================================

router.post(
    "/reviews",
    validate(createReviewSchema),
    createReviewController
);

router.patch(
    "/reviews/:reviewId",
    (req, res, next) => {
        const result = reviewIdParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    validate(updateReviewSchema),
    updateReviewController
);

router.delete(
    "/reviews/:reviewId",
    (req, res, next) => {
        const result = reviewIdParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    deleteReviewController
);

// ==========================================
// CUSTOMER WISHLIST
// ==========================================

router.get(
    "/wishlist",
    getMyWishlistController
);

router.post(
    "/wishlist/:accommodationId",
    (req, res, next) => {
        const result =
            wishlistAccommodationParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid accommodation ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    addWishlistItemController
);

router.delete(
    "/wishlist/:accommodationId",
    (req, res, next) => {
        const result =
            wishlistAccommodationParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid accommodation ID.",
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        next();
    },
    removeWishlistItemController
);

export default router;
