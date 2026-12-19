

import express from "express";

import { validateQuery } from "../middlewares/validate.middleware.js";

import {
    destinationQuerySchema
} from "../validators/destination.validator.js";

import {
    getDestinationsController
} from "../controllers/destination/getDestinations.controller.js";

import {
    getDestinationBySlugController
} from "../controllers/destination/getDestinationBySlug.controller.js";

const router = express.Router();

// Get published destinations
router.get(
    "/",
    validateQuery(destinationQuerySchema),
    getDestinationsController
);

// Get one published destination by slug
router.get(
    "/:slug",
    getDestinationBySlugController
);

export default router;
