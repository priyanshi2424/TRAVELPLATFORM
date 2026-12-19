import createRestaurant from "../../../services/admin/createRestaurant.service.js";

export const createRestaurantController = async (req, res, next) => {
    try {
        const restaurant = await createRestaurant(
            req.body,
            req.userId
        );

        return res.status(201).json({
            success: true,
            message: "Vegetarian restaurant created successfully.",
            restaurant
        });
    } catch (error) {
        return next(error);
    }
};