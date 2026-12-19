
import mongoose from "mongoose";
import { randomBytes } from "crypto";

const { Schema, model } = mongoose;

const paymentSchema = new Schema(
    {
        paymentReference: {
            type: String,
            required: true,
            unique: true,
            default: () =>
                `PAY-DEMO-${randomBytes(5).toString("hex").toUpperCase()}`
        },

        booking: {
            type: Schema.Types.ObjectId,
            ref: "Booking",
            required: true
        },

        guest: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
            required: true
        },

        paymentMethod: {
            type: String,
            enum: ["demo"],
            default: "demo",
            required: true
        },

        status: {
            type: String,
            enum: ["successful", "failed"],
            required: true
        },

        transactionReference: {
            type: String,
            default: () =>
                `TXN-DEMO-${randomBytes(5).toString("hex").toUpperCase()}`
        },

        description: {
            type: String,
            trim: true,
            default: "Simulated payment for TravelPlatform"
        }
    },
    {
        timestamps: true
    }
);

paymentSchema.index({
    guest: 1,
    createdAt: -1
});

paymentSchema.index({
    booking: 1,
    createdAt: -1
});

const Payment = model("Payment", paymentSchema);

export default Payment;
