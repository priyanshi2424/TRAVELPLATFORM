
import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
    {
        // Destination name
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 120
        },

        // URL-friendly unique identifier
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 150
        },

        // Geographic information
        country: {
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

        city: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100
        },

        // Destination information
        shortDescription: {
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

        // Destination photographs
        
        // Destination photographs
        images: {
            type: [{
                url: {
                    type: String,
                    required: true,
                    trim: true
                },
                publicId: {
                    type: String,
                    trim: true,
                    default: ""
                },
                isCover: {
                    type: Boolean,
                    default: false
                },
                source: {
                    type: String,
                    enum: ["", "unsplash", "cloudinary", "external"],
                    default: ""
                },
                photographerName: {
                    type: String,
                    trim: true,
                    maxlength: 200,
                    default: ""
                },
                photographerUrl: {
                    type: String,
                    trim: true,
                    maxlength: 2048,
                    default: ""
                },
                sourceUrl: {
                    type: String,
                    trim: true,
                    maxlength: 2048,
                    default: ""
                }
            }],
            validate: {
                validator: (images) => images.length <= 20,
                message: "A destination cannot have more than 20 images."
            },
            default: []
        },


        // GeoJSON location for geospatial queries
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },
            coordinates: {
                type: [Number],
                validate: {
                    validator: (coordinates) =>
                        coordinates.length === 2 &&
                        coordinates.every(Number.isFinite) &&
                        coordinates[0] >= -180 &&
                        coordinates[0] <= 180 &&
                        coordinates[1] >= -90 &&
                        coordinates[1] <= 90,
                    message: "Coordinates must contain valid longitude and latitude."
                }
            }
        },

        // Recommended travel period
        bestTimeToVisit: {
            type: [String],
            default: []
        },

        // Destination categories
        tags: {
            type: [String],
            default: []
        },

        // Publication status
        status: {
    type: String,
    enum: ["draft", "published", "inactive", "archived"],
    default: "draft"
},
 previousStatus: {
            type: String,
            enum: ["draft", "published", "inactive"],
            default: null
        },
archivedAt: {
    type: Date,
    default: null
},

archivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
},


        // Featured destinations
        isFeatured: {
            type: Boolean,
            default: false
        },

        // Admin tracking
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Geospatial index
destinationSchema.index({ location: "2dsphere" });

// Public destination search
destinationSchema.index({ status: 1, name: 1 });

// Featured destination queries
destinationSchema.index({ status: 1, isFeatured: 1 });

const Destination = mongoose.model(
    "Destination",
    destinationSchema
);

export default Destination;
