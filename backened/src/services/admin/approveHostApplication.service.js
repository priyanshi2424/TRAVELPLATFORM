
import mongoose from "mongoose";

import User from "../../models/user.model.js";
import HostApplication from "../../models/hostApplication.model.js";
import AppError from "../../utils/AppError.js";

const approveHostApplication = async (applicationId, adminId) => {
    const session = await mongoose.startSession();

    try {
        let approvedApplication = null;

        await session.withTransaction(async () => {
            const application = await HostApplication.findOne({
                _id: applicationId,
                status: "pending"
            }).session(session);

            if (!application) {
                throw new AppError(
                    "Pending host application not found.",
                    404
                );
            }

            const applicant = await User.findOne({
                _id: application.applicant,
                status: "active"
            }).session(session);

            if (!applicant) {
                throw new AppError(
                    "Applicant not found or account is not active.",
                    409
                );
            }

            // Preserve existing roles and add host only once
            await User.updateOne(
                { _id: applicant._id },
                { $addToSet: { roles: "host" } },
                { session, runValidators: true }
            );

            // Approve only if the application is still pending
            approvedApplication = await HostApplication.findOneAndUpdate(
                {
                    _id: applicationId,
                    status: "pending"
                },
                {
                    $set: {
                        status: "approved",
                        reviewedBy: adminId,
                        reviewedAt: new Date()
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!approvedApplication) {
                throw new AppError(
                    "This application has already been reviewed.",
                    409
                );
            }
        });

        return approvedApplication;

    } finally {
        await session.endSession();
    }
};

export default approveHostApplication;
