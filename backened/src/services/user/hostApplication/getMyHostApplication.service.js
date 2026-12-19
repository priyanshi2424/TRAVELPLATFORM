
import HostApplication from "../../../models/hostApplication.model.js";

const getMyHostApplication = async (userId) => {
    const application = await HostApplication.findOne({
        applicant: userId
    })
        .sort({ createdAt: -1 })
        .select(
            "hostingType experience description status reviewedAt rejectionReason createdAt updatedAt"
        )
        .lean();

    return application;
};

export default getMyHostApplication;
