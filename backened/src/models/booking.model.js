
import mongoose from "mongoose";
import { randomBytes } from "crypto";

const { Schema, model } = mongoose;

// Snapshot of the price for each night.
const nightlyPriceSchema = new Schema(
    {
        date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        },

        pricePerUnit: {
            type: Number,
            required: true,
            min: 1
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 1
        }
    },
    { _id: false }
);

const bookingSchema = new Schema(
    {
        // Unique booking reference shown to the customer.
        bookingReference: {
            type: String,
            required: true,
            unique: true,
            default: () =>
                `TRV-${randomBytes(5).toString("hex").toUpperCase()}`
        },

        // Customer who made the booking.
        guest: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Property owner.
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Booked property and room.
        accommodation: {
            type: Schema.Types.ObjectId,
            ref: "Accommodation",
            required: true
        },

        room: {
            type: Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        // Booking dates stored as YYYY-MM-DD strings.
        checkIn: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        },

        checkOut: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        },

        // Number of room units reserved.
        numberOfUnits: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isInteger
        },

        // Total guests across the booking.
        guests: {
            type: Number,
            required: true,
            min: 1,
            max: 100,
            validate: Number.isInteger
        },

        // Price snapshot at booking time.
        nightlyPrices: {
            type: [nightlyPriceSchema],
            required: true,
            validate: {
                validator: value => value.length > 0,
                message: "Nightly prices are required."
            }
        },

        subtotal: {
            type: Number,
            required: true,
            min: 1
        },

        totalPrice: {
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

        specialRequest: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000
        },

        // Payment will be integrated in Phase 11.
        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "cancelled",
                "completed"
            ],
            default: "pending",
            required: true
        },

        cancelledAt: {
            type: Date,
            default: null
        },

        cancellationReason: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500
        }
    },
    {
        timestamps: true
    }
);

// Customer booking history.
bookingSchema.index({
    guest: 1,
    createdAt: -1
});

// Host booking management.
bookingSchema.index({
    host: 1,
    status: 1,
    createdAt: -1
});

// Room booking lookup.
bookingSchema.index({
    room: 1,
    checkIn: 1,
    checkOut: 1
});

const Booking = model("Booking", bookingSchema);

export default Booking;
