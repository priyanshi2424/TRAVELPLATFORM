
import createAccommodation from "../../../services/host/accomodation/createAccommodation.service.js";

export const createAccommodationController = async (req, res, next) => {
    try {
        const accommodation = await createAccommodation(
            req.userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Accommodation created successfully.",
            accommodation
        });

    } catch (error) {
        return next(error);
    }
};
