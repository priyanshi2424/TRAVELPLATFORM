import getAdminRestaurants from "../../../services/admin/getAdminRestaurants.service.js";

export const getAdminRestaurantsController = async (req, res, next) => {
  try {
    const result = await getAdminRestaurants(req.validatedQuery);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};