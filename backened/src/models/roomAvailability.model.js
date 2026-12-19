
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const roomAvailabilitySchema = new Schema(
    {
        room: {
            type: Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Store dates as YYYY-MM-DD strings to avoid timezone shifts.
        date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        },

        blocked: {
            type: Boolean,
            default: false,
            required: true
        },

        // Inventory configured by the host.
        availableUnits: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Available units must be a whole number."
            }
        },

        // Inventory already reserved by bookings.
        reservedUnits: {
            type: Number,
            default: 0,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Reserved units must be a whole number."
            }
        },

        customPrice: {
            type: Number,
            default: null,
            min: 1,
            max: 1000000,
            validate: {
                validator: function (value) {
                    return value === null || Number.isInteger(value);
                },
                message: "Custom price must be a whole number."
            }
        },

        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    { timestamps: true }
);

// Only one availability record per room per date.
roomAvailabilitySchema.index(
    { room: 1, date: 1 },
    { unique: true }
);

roomAvailabilitySchema.index({ host: 1, date: 1 });

const RoomAvailability = model(
    "RoomAvailability",
    roomAvailabilitySchema
);

export default RoomAvailability;
