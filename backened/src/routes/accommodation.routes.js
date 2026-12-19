
import express from "express";

import { validateQuery } from "../middlewares/validate.middleware.js";

import {
    accommodationSearchQuerySchema
} from "../validators/accommodationSearch.validator.js";

import {
    searchAccommodationsController
} from "../controllers/accommodation/searchAccommodations.controller.js";

import {
    getBookableRoomsController
} from "../controllers/accommodation/getBookableRooms.controller.js";

import {
    getAccommodationReviewsController
} from "../controllers/review/getAccommodationReviews.controller.js";

const router = express.Router();

// Public accommodation search
router.get(
    "/search",
    validateQuery(accommodationSearchQuerySchema),
    searchAccommodationsController
);

// Public active rooms for a published accommodation
router.get(
    "/:accommodationId/rooms",
    getBookableRoomsController
);

// Public reviews for a published accommodation
router.get(
    "/:accommodationId/reviews",
    getAccommodationReviewsController
);

export default router;
