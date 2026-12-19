
import express from "express";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
    validate,
    validateQuery
} from "../middlewares/validate.middleware.js";

import {
    createAccommodationSchema,
    updateAccommodationSchema,
    myAccommodationsQuerySchema
} from "../validators/accommodation.validator.js";

import {
    createAccommodationController
} from "../controllers/host/accomodation/createAccommodation.controller.js";

import {
    getMyAccommodationsController
} from "../controllers/host/accomodation/getMyAccommodations.controller.js";

import {
    getMyAccommodationByIdController
} from "../controllers/host/accomodation/getMyAccommodationById.controller.js";

import {
    updateMyAccommodationController
} from "../controllers/host/accomodation/updateMyAccommodation.controller.js";

import {
    submitAccommodationForReviewController
} from "../controllers/host/accomodation/submitAccommodationForReview.controller.js";

import {
    archiveMyAccommodationController
} from "../controllers/host/accomodation/archiveMyAccommodation.controller.js";

import {
    getUserByIdController
} from "../controllers/user/account/getUserById.controller.js";

import {
    uploadAccommodationImagesController
} from "../controllers/host/accomodation/uploadAccommodationImages.controller.js";
import {
    setAccommodationCoverImageController
} from "../controllers/host/accomodation/setAccommodationCoverImage.controller.js";
import {
    updateAccommodationImageCategoryController
} from "../controllers/host/accomodation/updateAccommodationImageCategory.controller.js";

import {
    uploadAccommodationImages,
    uploadRoomImages
} from "../middlewares/upload.middleware.js";
import {
    deleteAccommodationImageController
} from "../controllers/host/accomodation/deleteAccommodationImage.controller.js";
const router = express.Router();

import {
    createRoomSchema,
    myRoomsQuerySchema,
    updateRoomSchema,
    updateRoomImageCategorySchema,
     updateRoomStatusSchema
} from "../validators/room.validator.js";
// Create accommodation
import {
    uploadRoomImagesController
} from "../controllers/host/room/uploadRoomImages.controller.js";
import {
    setRoomCoverImageController
} from "../controllers/host/room/setRoomCoverImage.controller.js";
import {
    updateRoomImageCategoryController
} from "../controllers/host/room/updateRoomImageCategory.controller.js";
router.post(
    "/accommodations",
    authenticateUser,
    authorizeRoles("host"),
    validate(createAccommodationSchema),
    createAccommodationController
);
import {
    createRoomController
} from "../controllers/host/room/createRoom.controller.js";
import {
    getMyRoomsController
} from "../controllers/host/room/getMyRooms.controller.js";
import {
    getMyRoomByIdController
} from "../controllers/host/room/getMyRoomById.controller.js";
import {
    archiveMyRoomController
} from "../controllers/host/room/archiveMyRoom.controller.js";
import {
    updateMyRoomController
} from "../controllers/host/room/updateMyRoom.controller.js";
import {
    updateRoomStatusController
} from "../controllers/host/room/updateRoomStatus.controller.js";
import {
    deleteRoomImageController
} from "../controllers/host/room/deleteRoomImage.controller.js";
import { getRoomCalendarController } from "../controllers/host/room/getRoomCalendar.controller.js";
import { updateRoomPricingController } from "../controllers/host/room/updateRoomPricing.controller.js";
import { updateRoomAvailabilityController } from "../controllers/host/room/updateRoomAvailability.controller.js";

import {
    roomCalendarQuerySchema,
    updateRoomPricingSchema,
    updateRoomAvailabilitySchema
} from "../validators/roomAvailability.validator.js";
// Get accommodations belonging to the logged-in host
router.get(
    "/accommodations",
    authenticateUser,
    authorizeRoles("host"),
    validateQuery(myAccommodationsQuerySchema),
    getMyAccommodationsController
);

// Get one accommodation owned by the logged-in host
router.get(
    "/accommodations/:id",
    authenticateUser,
    authorizeRoles("host"),
    getMyAccommodationByIdController
);

// Update an accommodation
router.patch(
    "/accommodations/:id",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateAccommodationSchema),
    updateMyAccommodationController
);
// Upload accommodation images
router.post(
    "/accommodations/:id/images",
    authenticateUser,
    authorizeRoles("host"),
    uploadAccommodationImages,
    uploadAccommodationImagesController
);

// Submit accommodation for admin review
router.patch(
    "/accommodations/:id/submit",
    authenticateUser,
    authorizeRoles("host"),
    submitAccommodationForReviewController
);

// Archive an accommodation
router.patch(
    "/accommodations/:id/archive",
    authenticateUser,
    authorizeRoles("host"),
    archiveMyAccommodationController
);
// Change accommodation cover image
router.patch(
    "/accommodations/:id/images/:imageId/cover",
    authenticateUser,
    authorizeRoles("host"),
    setAccommodationCoverImageController
);
// Update accommodation image category
router.patch(
    "/accommodations/:id/images/:imageId/category",
    authenticateUser,
    authorizeRoles("host"),
    updateAccommodationImageCategoryController
);// Delete an accommodation image
router.delete(
    "/accommodations/:id/images/:imageId",
    authenticateUser,
    authorizeRoles("host"),
    deleteAccommodationImageController
);
// Create a room for an accommodation
router.post(
    "/accommodations/:accommodationId/rooms",
    authenticateUser,
    authorizeRoles("host"),
    validate(createRoomSchema),
    createRoomController
);
router.get(
    "/accommodations/:accommodationId/rooms",
    authenticateUser,
    authorizeRoles("host"),
    validateQuery(myRoomsQuerySchema),
    getMyRoomsController
);
// Get one room belonging to the logged-in host
router.get(
    "/rooms/:roomId",
    authenticateUser,
    authorizeRoles("host"),
    getMyRoomByIdController
);
// Update a room belonging to the logged-in host
router.patch(
    "/rooms/:roomId",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateRoomSchema),
    updateMyRoomController
);
// Archive a room belonging to the logged-in host
router.patch(
    "/rooms/:roomId/archive",
    authenticateUser,
    authorizeRoles("host"),
    archiveMyRoomController
);
router.post(
    "/rooms/:roomId/images",
    authenticateUser,
    authorizeRoles("host"),
    uploadRoomImages,
    uploadRoomImagesController
);
// Change room cover image
router.patch(
    "/rooms/:roomId/images/:imageId/cover",
    authenticateUser,
    authorizeRoles("host"),
    setRoomCoverImageController
);
// Update room image category
router.patch(
    "/rooms/:roomId/images/:imageId/category",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateRoomImageCategorySchema),
    updateRoomImageCategoryController
);
// Activate or deactivate a room
router.patch(
    "/rooms/:roomId/status",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateRoomStatusSchema),
    updateRoomStatusController
);
// Delete a room image
router.delete(
    "/rooms/:roomId/images/:imageId",
    authenticateUser,
    authorizeRoles("host"),
    deleteRoomImageController
);
// Room calendar and availability

// Room calendar and availability
router.get(
    "/rooms/:roomId/calendar",
    authenticateUser,
    authorizeRoles("host"),
    validateQuery(roomCalendarQuerySchema),
    getRoomCalendarController
);

router.put(
    "/rooms/:roomId/pricing",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateRoomPricingSchema),
    updateRoomPricingController
);

router.put(
    "/rooms/:roomId/availability/:date",
    authenticateUser,
    authorizeRoles("host"),
    validate(updateRoomAvailabilitySchema),
    updateRoomAvailabilityController
);


// Public host profile — keep this route last
router.get("/:id", getUserByIdController);

export default router;
