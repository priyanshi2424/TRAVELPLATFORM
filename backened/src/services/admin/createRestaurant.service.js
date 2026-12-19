import Restaurant from "../../models/restaurant.model.js";
import AppError from "../../utils/AppError.js";

const createRestaurant = async (restaurantData, adminId) => {
    try {
        // Enforce vegetarian-only restaurant listings.
        if (restaurantData.vegetarian !== true) {
            throw new AppError(
                "Only vegetarian restaurants can be added.",
                400
            );
        }

        const dishes = restaurantData.signatureDishes || [];

        if (dishes.some((dish) => dish.vegetarian !== true)) {
            throw new AppError(
                "All signature dishes must be vegetarian.",
                400
            );
        }

        const restaurant = new Restaurant({
            ...restaurantData,
            vegetarian: true,
            createdBy: adminId
        });

        await restaurant.save();

        return restaurant;
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }

        if (error.code === 11000) {
            throw new AppError(
                "A restaurant with this slug already exists.",
                409
            );
        }

        if (error.name === "ValidationError") {
            throw new AppError(
                "Restaurant data is invalid.",
                400
            );
        }

        throw error;
    }
};

export default createRestaurant;