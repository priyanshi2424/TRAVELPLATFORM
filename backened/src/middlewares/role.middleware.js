

export const authorizeRoles = (...allowedRoles) => {

    // Prevent incorrect middleware configuration
    if (
        allowedRoles.length === 0 ||
        allowedRoles.some((role) => typeof role !== "string" || !role.trim())
    ) {
        throw new Error("authorizeRoles requires valid role names.");
    }

    return (req, res, next) => {

        // Authentication must run before role authorization
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Read roles only from the authenticated database user
        const userRoles = Array.isArray(req.user.roles)
            ? req.user.roles
            : [];

        // User needs at least one permitted role
        const hasPermission = allowedRoles.some((role) =>
            userRoles.includes(role)
        );

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource."
            });
        }

        return next();
    };
};
