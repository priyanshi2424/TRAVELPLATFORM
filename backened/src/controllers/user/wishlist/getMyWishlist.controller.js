
import getMyWishlist from "../../../services/wishlist/getMyWishlist.service.js";

const getMyWishlistController = async (req, res, next) => {
    try {
        const result = await getMyWishlist(req.userId);

        res.status(200).json({
            success: true,
            message: "Wishlist fetched successfully.",
            ...result
        });
    } catch (error) {
        next(error);
    }
};

export default getMyWishlistController;
