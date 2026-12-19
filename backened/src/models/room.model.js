
import mongoose from "mongoose";

const { Schema, model } = mongoose;

// Room photographs
const roomImageSchema = new Schema(
    {
        url: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2048
        },
        publicId: {
            type: String,
            trim: true,
            default: "",
            maxlength: 255
        },
        category: {
            type: String,
            enum: [
                "bedroom",
                "bathroom",
                "view",
                "other"
            ],
            default: "other"
        },
        isCover: {
            type: Boolean,
            default: false
        },
        source: {
            type: String,
            enum: ["cloudinary", "external"],
            default: "cloudinary"
        }
    },
    { _id: true }
);

// Bed configuration
const bedSchema = new Schema(
    {
        bedType: {
            type: String,
            required: true,
            enum: [
                "single",
                "double",
                "queen",
                "king",
                "bunk",
                "sofa_bed",
                "other"
            ]
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            max: 50
        }
    },
    { _id: false }
);

// Main room model
const roomSchema = new Schema(
    {
        // Parent accommodation
        accommodation: {
            type: Schema.Types.ObjectId,
            ref: "Accommodation",
            required: true
        },

        // Room owner
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Basic room information
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150
        },

        roomType: {
            type: String,
            required: true,
            enum: [
                "standard",
                "deluxe",
                "suite",
                "premium",
                "dormitory",
                "private_room",
                "shared_room",
                "entire_unit",
                "other"
            ]
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 2000
        },

        // Inventory
        totalUnits: {
            type: Number,
            required: true,
            min: 1,
            max: 10000
        },

        // Guest capacity per unit
        maxGuests: {
            type: Number,
            required: true,
            min: 1,
            max: 100
        },

        // Room configuration
        bedrooms: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        beds: {
            type: [bedSchema],
            default: []
        },

        bathrooms: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        // Room-specific facilities
        amenities: {
            type: [String],
            default: []
        },

        // Room photographs
        images: {
            type: [roomImageSchema],
            default: []
        },

        // Room status
        status: {
            type: String,
            enum: [
                "draft",
                "active",
                "inactive",
                "archived"
            ],
            default: "draft",
            index: true
        },

        archivedAt: {
            type: Date,
            default: null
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

// Indexes
roomSchema.index({
    accommodation: 1,
    status: 1
});

roomSchema.index({
    host: 1,
    accommodation: 1
});

const Room = model("Room", roomSchema);

export default Room;

