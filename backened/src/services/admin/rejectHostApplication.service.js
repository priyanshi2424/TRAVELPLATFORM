
import HostApplication from "../../models/hostApplication.model.js";
import AppError from "../../utils/AppError.js";

const rejectHostApplication = async (
    applicationId,
    adminId,
    rejectionReason
) => {
    const application = await HostApplication.findOneAndUpdate(
        {
            _id: applicationId,
            status: "pending"
        },
        {
            $set: {
                status: "rejected",
                rejectionReason,
                reviewedBy: adminId,
                reviewedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!application) {
        throw new AppError(
            "Pending host application not found or already reviewed.",
            404
        );
    }

    return application;
};

export default rejectHostApplication;
