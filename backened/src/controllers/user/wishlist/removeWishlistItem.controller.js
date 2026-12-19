
import removeWishlistItem from "../../../services/wishlist/removeWishlistItem.service.js";

const removeWishlistItemController = async (req, res, next) => {
    try {
        const result = await removeWishlistItem(
            req.userId,
            req.params.accommodationId
        );

        res.status(200).json({
            success: true,
            message: result.removed
                ? "Accommodation removed from wishlist."
                : "Accommodation was not in your wishlist.",
            removed: result.removed
        });
    } catch (error) {
        next(error);
    }
};

export default removeWishlistItemController;
