import updateRestaurant from "../../../services/admin/updateRestaurant.service.js";

export const updateRestaurantController = async (req, res, next) => {
  try {
    const restaurant = await updateRestaurant(
      req.params.id,
      req.body,
      req.userId
    );

    return res.status(200).json({
      success: true,
      message: "Vegetarian restaurant updated successfully.",
      restaurant,
    });
  } catch (error) {
    return next(error);
  }
};