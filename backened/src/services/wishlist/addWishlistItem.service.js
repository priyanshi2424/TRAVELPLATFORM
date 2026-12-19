
import mongoose from "mongoose";
import Wishlist from "../../models/wishlist.model.js";
import Accommodation from "../../models/accommodation.model.js";
import AppError from "../../utils/AppError.js";

const addWishlistItem = async (guestId, accommodationId) => {
    if (
        !mongoose.Types.ObjectId.isValid(guestId) ||
        !mongoose.Types.ObjectId.isValid(accommodationId)
    ) {
        throw new AppError("Invalid customer or accommodation ID.", 400);
    }

    const accommodation = await Accommodation.findOne({
        _id: accommodationId,
        status: "published"
    }).select("_id");

    if (!accommodation) {
        throw new AppError("Published accommodation not found.", 404);
    }

    const wishlistItem = await Wishlist.findOneAndUpdate(
        {
            guest: guestId,
            accommodation: accommodationId
        },
        {
            $setOnInsert: {
                guest: guestId,
                accommodation: accommodationId
            }
        },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
        }
    ).populate(
        "accommodation",
        "name slug propertyType summary images address guestCapacity"
    );

    return wishlistItem;
};

export default addWishlistItem;
