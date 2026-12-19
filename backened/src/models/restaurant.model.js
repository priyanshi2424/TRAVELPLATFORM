import mongoose from "mongoose";

const signatureDishSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 120
        },
        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        vegetarian: {
            type: Boolean,
            required: true,
            enum: [true],
            default: true
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        }
    },
    { _id: false }
);

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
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

        city: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        destination: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Destination",
    default: null
},

        location: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        cuisine: {
            type: [{
                type: String,
                trim: true,
                maxlength: 80
            }],
            required: true,
            validate: {
                validator: (items) => items.length > 0,
                message: "At least one cuisine is required."
            }
        },

        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80
        },

        rating: {
            type: Number,
            min: 0,
            max: 5,
            default: 0
        },

        reviewCount: {
            type: Number,
            min: 0,
            default: 0
        },

        priceForTwo: {
            type: Number,
            required: true,
            min: 0
        },

        // Only vegetarian restaurants are allowed.
        vegetarian: {
            type: Boolean,
            required: true,
            enum: [true],
            default: true
        },

        openingHours: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        image: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 20,
            maxlength: 3000
        },

        facilities: {
            type: [{
                type: String,
                trim: true,
                maxlength: 100
            }],
            default: []
        },

        signatureDishes: {
            type: [signatureDishSchema],
            default: []
        },

        status: {
            type: String,
            enum: ["draft", "published", "inactive", "archived"],
            default: "draft"
        },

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

// Restaurant indexes
restaurantSchema.index({ status: 1, city: 1 });
restaurantSchema.index({ status: 1, category: 1 });
restaurantSchema.index({ status: 1, rating: -1 });

const Restaurant = mongoose.model(
    "Restaurant",
    restaurantSchema
);

export default Restaurant;