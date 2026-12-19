
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const roomPricingSchema = new Schema(
    {
        room: {
            type: Schema.Types.ObjectId,
            ref: "Room",
            required: true,
            unique: true,
            index: true
        },

        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        basePrice: {
            type: Number,
            required: true,
            min: 1,
            max: 1000000
        },

        weekendPrice: {
            type: Number,
            required: true,
            min: 1,
            max: 1000000
        },

        currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
            required: true
        },

        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

roomPricingSchema.index(
    { room: 1, host: 1 },
    { unique: true }
);

const RoomPricing = model("RoomPricing", roomPricingSchema);

export default RoomPricing;
