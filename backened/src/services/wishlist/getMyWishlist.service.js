
import mongoose from "mongoose";
import Wishlist from "../../models/wishlist.model.js";
import AppError from "../../utils/AppError.js";

const getMyWishlist = async (guestId) => {
    if (!mongoose.Types.ObjectId.isValid(guestId)) {
        throw new AppError("Invalid customer ID.", 400);
    }

    const wishlistItems = await Wishlist.find({
        guest: guestId
    })
        .populate({
            path: "accommodation",
            select: "name slug propertyType summary images address guestCapacity status",
            match: {
                status: "published"
            }
        })
        .sort({ createdAt: -1 })
        .lean();

    // Exclude entries whose accommodation is no longer published.
    const wishlist = wishlistItems.filter(
        (item) => item.accommodation !== null
    );


    return {
        wishlist,
        total: wishlist.length
    };
};

export default getMyWishlist;
