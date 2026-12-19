
import mongoose from "mongoose";
import Wishlist from "../../models/wishlist.model.js";
import AppError from "../../utils/AppError.js";

const removeWishlistItem = async (guestId, accommodationId) => {
    if (
        !mongoose.Types.ObjectId.isValid(guestId) ||
        !mongoose.Types.ObjectId.isValid(accommodationId)
    ) {
        throw new AppError("Invalid customer or accommodation ID.", 400);
    }

    const deletedItem = await Wishlist.findOneAndDelete({
        guest: guestId,
        accommodation: accommodationId
    });

    return {
        removed: Boolean(deletedItem)
    };
};

export default removeWishlistItem;

