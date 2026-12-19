import Restaurant from "../../models/restaurant.model.js";
import AppError from "../../utils/AppError.js";

const updateRestaurant = async (restaurantId, updateData, adminId) => {
  try {
    if (updateData.vegetarian !== undefined && updateData.vegetarian !== true) {
      throw new AppError("Only vegetarian restaurants can be maintained.", 400);
    }

    if (
      updateData.signatureDishes &&
      updateData.signatureDishes.some((dish) => dish.vegetarian !== true)
    ) {
      throw new AppError("All signature dishes must be vegetarian.", 400);
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      throw new AppError("Restaurant not found.", 404);
    }

    Object.assign(restaurant, updateData, {
      vegetarian: true,
      updatedBy: adminId,
    });

    await restaurant.save();

    return restaurant;
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error.code === 11000) {
      throw new AppError("A restaurant with this slug already exists.", 409);
    }

    if (error.name === "ValidationError") {
      throw new AppError("Restaurant data is invalid.", 400);
    }

    throw error;
  }
};

export default updateRestaurant;