import getRestaurants from "../../services/restaurant/getRestaurants.service.js";

export const getRestaurantsController = async (req, res, next) => {
  try {
    const result = await getRestaurants(req.validatedQuery);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};