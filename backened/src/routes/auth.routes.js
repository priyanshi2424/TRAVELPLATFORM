import express from "express";






import { register } from "../controllers/auth/register/register.controller.js";
import { login } from "../controllers/auth/login/login.controller.js";
import { logout } from "../controllers/auth/logout/logout.controller.js";

import { validate } from "../middlewares/validate.middleware.js";
import {
    registerSchema,
    loginSchema
} from "../validators/auth.validator.js";

const router = express.Router();

// Registration
router.post("/register", validate(registerSchema), register);

// Login
router.post("/login", validate(loginSchema), login);

// Logout
router.post("/logout", logout);

export default router;
