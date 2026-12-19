
import express from "express";

import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
    validate,
    validateQuery
} from "../middlewares/validate.middleware.js";

// Host application controllers
import {
    getPendingApplicationsController
} from "../controllers/admin/hostApplication/getPendingApplications.controller.js";

import {
    approveHostApplicationController
} from "../controllers/admin/hostApplication/approveHostApplication.controller.js";

import {
    rejectHostApplicationController
} from "../controllers/admin/hostApplication/rejectHostApplication.controller.js";

// Destination controllers
import {
    createDestinationController
} from "../controllers/admin/destination/createDestination.controller.js";

import {
    updateDestinationStatusController
} from "../controllers/admin/destination/updateDestinationStatus.controller.js";

import {
    updateDestinationController
} from "../controllers/admin/destination/updateDestination.controller.js";

import {
    archiveDestinationController
} from "../controllers/admin/destination/archiveDestination.controller.js";

import {
    restoreDestinationController
} from "../controllers/admin/destination/restoreDestination.controller.js";

import {
    getDestinationsController
} from "../controllers/admin/destination/getDestinations.controller.js";

import {
    getDestinationByIdController
} from "../controllers/admin/destination/getDestinationById.controller.js";

// Accommodation controllers
import {
    getPendingAccommodationsController
} from "../controllers/admin/accomodation/getPendingAccommodations.controller.js";

import {
    approveAccommodationController
} from "../controllers/admin/accomodation/approveAccommodation.controller.js";

import {
    rejectAccommodationController
} from "../controllers/admin/accomodation/rejectAccommodation.controller.js";

// Restaurant controllers
import {
    createRestaurantController
} from "../controllers/admin/restaurant/createRestaurant.controller.js";

import {
    updateRestaurantController
} from "../controllers/admin/restaurant/updateRestaurant.controller.js";

import {
    getAdminRestaurantsController
} from "../controllers/admin/restaurant/getAdminRestaurants.controller.js";

// Validators
import {
    rejectHostApplicationSchema,
    pendingApplicationsQuerySchema,
    adminDestinationsQuerySchema
} from "../validators/admin.validator.js";

import {
    createDestinationSchema,
    updateDestinationSchema,
    updateDestinationStatusSchema
} from "../validators/destination.validator.js";

import {
    pendingAccommodationsQuerySchema,
    rejectAccommodationSchema
} from "../validators/accommodation.validator.js";

import {
    createRestaurantSchema,
    updateRestaurantSchema,
    adminRestaurantQuerySchema
} from "../validators/restaurant.validator.js";

const router = express.Router();

// Authentication and authorization
router.use(authenticateUser);
router.use(authorizeRoles("admin"));

// Host application routes
router.get(
    "/host-applications",
    validateQuery(pendingApplicationsQuerySchema),
    getPendingApplicationsController
);

router.patch(
    "/host-applications/:applicationId/approve",
    approveHostApplicationController
);

router.patch(
    "/host-applications/:applicationId/reject",
    validate(rejectHostApplicationSchema),
    rejectHostApplicationController
);

// Destination routes
router.get(
    "/destinations",
    validateQuery(adminDestinationsQuerySchema),
    getDestinationsController
);

router.get(
    "/destinations/:id",
    getDestinationByIdController
);

router.post(
    "/destinations",
    validate(createDestinationSchema),
    createDestinationController
);

router.patch(
    "/destinations/:id",
    validate(updateDestinationSchema),
    updateDestinationController
);

router.patch(
    "/destinations/:id/status",
    validate(updateDestinationStatusSchema),
    updateDestinationStatusController
);

router.patch(
    "/destinations/:id/archive",
    archiveDestinationController
);

router.patch(
    "/destinations/:id/restore",
    restoreDestinationController
);

// Accommodation moderation routes
router.get(
    "/accommodations/pending",
    validateQuery(pendingAccommodationsQuerySchema),
    getPendingAccommodationsController
);

router.patch(
    "/accommodations/:accommodationId/approve",
    approveAccommodationController
);

router.patch(
    "/accommodations/:accommodationId/reject",
    validate(rejectAccommodationSchema),
    rejectAccommodationController
);

// Restaurant routes
router.get(
    "/restaurants",
    validateQuery(adminRestaurantQuerySchema),
    getAdminRestaurantsController
);

router.post(
    "/restaurants",
    validate(createRestaurantSchema),
    createRestaurantController
);

router.patch(
    "/restaurants/:id",
    validate(updateRestaurantSchema),
    updateRestaurantController
);

export default router;
