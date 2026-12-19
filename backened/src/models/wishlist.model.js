
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const wishlistSchema = new Schema(
    {
        // Customer who owns this wishlist entry.
        guest: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Saved accommodation.
        accommodation: {
            type: Schema.Types.ObjectId,
            ref: "Accommodation",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate accommodation entries for one customer.
wishlistSchema.index(
    {
        guest: 1,
        accommodation: 1
    },
    {
        unique: true
    }
);

// Efficient customer wishlist retrieval.
wishlistSchema.index({
    guest: 1,
    createdAt: -1
});

const Wishlist = model("Wishlist", wishlistSchema);

export default Wishlist;
