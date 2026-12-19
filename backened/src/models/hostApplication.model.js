
import mongoose from "mongoose";

const hostApplicationSchema = new mongoose.Schema(
    {
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        hostingType: {
            type: String,
            enum: ["individual", "business"],
            required: true
        },

        experience: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        description: {
            type: String,
            trim: true,
            required: true,
            minlength: 30,
            maxlength: 2000
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        },

        rejectionReason: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        }
    },
    { timestamps: true }
);

// Prevent a user from having multiple pending applications
hostApplicationSchema.index(
    { applicant: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "pending" }
    }
);

const HostApplication = mongoose.model(
    "HostApplication",
    hostApplicationSchema
);

export default HostApplication;
