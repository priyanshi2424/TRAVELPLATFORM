
import addWishlistItem from "../../../services/wishlist/addWishlistItem.service.js";

const addWishlistItemController = async (req, res, next) => {
    try {
        const wishlistItem = await addWishlistItem(
            req.userId,
            req.params.accommodationId
        );

        res.status(200).json({
            success: true,
            message: "Accommodation saved to wishlist.",
            wishlistItem
        });
    } catch (error) {
        next(error);
    }
};

export default addWishlistItemController;


