
import getMyPayments from "../../../services/payment/getMyPayments.service.js";

export const getMyPaymentsController = async (req, res, next) => {
    try {
        const result = await getMyPayments(
            req.userId,
            req.query
        );

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        return next(error);
    }
};
