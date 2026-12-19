import getRestaurantBySlug from "../../services/restaurant/getRestaurantBySlug.service.js";

export const getRestaurantBySlugController = async (req, res, next) => {
  try {
    const restaurant = await getRestaurantBySlug(req.params.slug);

    return res.status(200).json({
      success: true,
      restaurant,
    });
  } catch (error) {
    return next(error);
  }
};