
import mongoose from "mongoose";

const { Schema, model } = mongoose;

// Property photographs
const accommodationImageSchema = new Schema(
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
                "exterior",
                "living_room",
                "bedroom",
                "bathroom",
                "kitchen",
                "dining_area",
                "amenities",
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

// Property address
const addressSchema = new Schema(
    {
        addressLine1: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },
        addressLine2: {
            type: String,
            trim: true,
            default: "",
            maxlength: 200
        },
        city: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        state: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100
        },
        country: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        postalCode: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20
        }
    },
    { _id: false }
);

// GeoJSON location
const locationSchema = new Schema(
    {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point",
            required: true
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: (coordinates) =>
                    Array.isArray(coordinates) &&
                    coordinates.length === 2 &&
                    Number.isFinite(coordinates[0]) &&
                    Number.isFinite(coordinates[1]) &&
                    coordinates[0] >= -180 &&
                    coordinates[0] <= 180 &&
                    coordinates[1] >= -90 &&
                    coordinates[1] <= 90,
                message: "Invalid GeoJSON coordinates."
            }
        }
    },
    { _id: false }
);

// House rules
const houseRulesSchema = new Schema(
    {
        smokingAllowed: {
            type: Boolean,
            default: false
        },
        petsAllowed: {
            type: Boolean,
            default: false
        },
        partiesAllowed: {
            type: Boolean,
            default: false
        },
        childrenAllowed: {
            type: Boolean,
            default: true
        },
        additionalRules: {
            type: [String],
            default: []
        }
    },
    { _id: false }
);

// Main accommodation model
const accommodationSchema = new Schema(
    {
        // Property owner
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Optional curated destination reference
        destination: {
            type: Schema.Types.ObjectId,
            ref: "Destination",
            default: null
        },

        // Basic information
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 150
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 180
        },

        propertyType: {
            type: String,
            required: true,
            enum: [
                "apartment",
                "house",
                "villa",
                "hotel",
                "hostel",
                "resort",
                "guesthouse",
                "cottage",
                "cabin",
                "farmhouse",
                "other"
            ]
        },

        listingType: {
            type: String,
            required: true,
            enum: [
                "entire_place",
                "private_room",
                "shared_room"
            ]
        },

        summary: {
            type: String,
            required: true,
            trim: true,
            minlength: 20,
            maxlength: 300
        },

        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 50,
            maxlength: 5000
        },

        // Guest capacity
        guestCapacity: {
            type: Number,
            required: true,
            min: 1,
            max: 100
        },

        // Property address and geographical position
        address: {
            type: addressSchema,
            required: true
        },

        location: {
            type: locationSchema,
            default: undefined
        },

        // Property photographs
        images: {
            type: [accommodationImageSchema],
            default: []
        },

        // Property-level amenities
        amenities: {
            type: [String],
            default: []
        },

        // Accessibility features
        accessibilityFeatures: {
            type: [String],
            default: []
        },

        // House rules
        houseRules: {
            type: houseRulesSchema,
            default: () => ({})
        },

        // Check-in and check-out information
        checkIn: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100
        },

        checkOut: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100
        },

        // Moderation and publication
        status: {
            type: String,
            enum: [
                "draft",
                "pending_review",
                "published",
                "rejected",
                "inactive",
                "archived"
            ],
            default: "draft",
            index: true
        },

        rejectionReason: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000
        },

        reviewedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        },

        archivedAt: {
            type: Date,
            default: null
        },

        archivedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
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
accommodationSchema.index({
    host: 1,
    status: 1
});

accommodationSchema.index({
    destination: 1,
    status: 1
});

accommodationSchema.index({
    location: "2dsphere"
});

const Accommodation =
    model("Accommodation", accommodationSchema);

export default Accommodation;
