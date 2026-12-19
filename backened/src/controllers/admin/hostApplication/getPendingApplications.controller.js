

import getPendingApplications from "../../../services/admin/getPendingApplications.service.js";

export const getPendingApplicationsController = async (req, res, next) => {
    try {
        const { page, limit } = req.validatedQuery;

        const result = await getPendingApplications(
            Number(page),
            Number(limit)
        );

        return res.status(200).json({
            success: true,
            message: "Pending host applications fetched successfully.",
            ...result
        });
    } catch (error) {
        return next(error);
    }
};
