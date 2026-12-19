
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        // Basic information
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        // User roles
        roles: {
            type: [String],
            enum: ["user", "host", "admin"],
            default: ["user"]
        },

        // Account status
        status: {
            type: String,
            enum: ["active", "suspended", "deactivated"],
            default: "active"
        },

        // Authentication session version
        tokenVersion: {
            type: Number,
            default: 0,
            min: 0
        },

        // Profile information
        avatar: {
            type: String,
            default: ""
        },

        phone: {
            type: String,
            trim: true,
            default: null
        },

        // Email verification
        isEmailVerified: {
            type: Boolean,
            default: false
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        },

        emailVerificationTokenHash: {
            type: String,
            select: false
        },

        emailVerificationExpiresAt: {
            type: Date,
            select: false
        },

        // Phone verification
        phoneVerifiedAt: {
            type: Date,
            default: null
        },

        // Password reset
        passwordResetTokenHash: {
            type: String,
            select: false
        },

        passwordResetExpiresAt: {
            type: Date,
            select: false
        },

        passwordChangedAt: {
            type: Date,
            select: false
        },

        // Account activity
        lastLoginAt: {
            type: Date,
            default: null
        },

        // Travel preferences
        preferences: {
            preferredLanguage: {
                type: String,
                default: "en"
            },

            preferredCurrency: {
                type: String,
                default: "INR"
            },

            travelInterests: {
                type: [String],
                default: []
            },

            accommodationTypes: {
                type: [String],
                default: []
            }
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
