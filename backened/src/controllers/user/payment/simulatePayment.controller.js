
import simulatePayment from "../../../services/payment/simulatePayment.service.js";

export const simulatePaymentController = async (req, res, next) => {
    try {
        const result = await simulatePayment(
            req.userId,
            req.body.bookingId,
            req.body.outcome
        );

        return res.status(200).json({
            success: true,
            message:
                result.payment.status === "successful"
                    ? "Simulated payment successful. No real money was charged."
                    : "Simulated payment failed. No real money was charged.",
            payment: result.payment,
            booking: result.booking
        });
    } catch (error) {
        return next(error);
    }
};
