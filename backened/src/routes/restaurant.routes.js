import express from "express";

import { validateQuery } from "../middlewares/validate.middleware.js";

import {
    restaurantQuerySchema
} from "../validators/restaurant.validator.js";

import {
    getRestaurantsController
} from "../controllers/restaurant/getRestaurants.controller.js";

import {
    getRestaurantBySlugController
} from "../controllers/restaurant/getRestaurantBySlug.controller.js";

const router = express.Router();

router.get(
    "/",
    validateQuery(restaurantQuerySchema),
    getRestaurantsController
);

router.get(
    "/:slug",
    getRestaurantBySlugController
);

export default router;