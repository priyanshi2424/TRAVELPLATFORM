import Restaurant from "../../models/restaurant.model.js";
import AppError from "../../utils/AppError.js";

const getRestaurantBySlug = async (slug) => {
  const restaurant = await Restaurant.findOne({
    slug,
    status: "published",
    vegetarian: true,
  }).select("-createdBy -updatedBy -__v");

  if (!restaurant) {
    throw new AppError("Vegetarian restaurant not found.", 404);
  }

  return restaurant;
};

export default getRestaurantBySlug;