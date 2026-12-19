
import User from "../../../models/user.model.js";
import HostApplication from "../../../models/hostApplication.model.js";
import AppError from "../../../utils/AppError.js";

const createHostApplication = async (userId, applicationData) => {
    // 1. Find the authenticated user
    const user = await User.findById(userId);

    if (!user) {
        throw new AppError("User not found.", 404);
    }

    // 2. Prevent existing hosts from applying again
    if (user.roles.includes("host")) {
        throw new AppError("You are already registered as a host.", 409);
    }

    // 3. Check for an existing pending application
    const existingApplication = await HostApplication.findOne({
        applicant: userId,
        status: "pending"
    });

    if (existingApplication) {
        throw new AppError(
            "You already have a pending host application.",
            409
        );
    }

    // 4. Create application using authenticated user's ID
    const application = await HostApplication.create({
        applicant: userId,
        hostingType: applicationData.hostingType,
        experience: applicationData.experience,
        description: applicationData.description
    });

    return application;
};

export default createHostApplication;
