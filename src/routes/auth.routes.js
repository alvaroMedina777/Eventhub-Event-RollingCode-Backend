import { Router } from "express";
import {
  registerUser,
  login,
  verifyEmail,
  logout,
  getMe,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.js";
import {
  loginLimiter,
  registerLimiter,
  verifyEmailLimiter,
} from "../middlewares/rateLimit.js";
import {
  handleValidationErrors,
  loginValidation,
  registerValidation,
  validationPassword,
  verifyEmailValidation,
} from "../middlewares/validators.js";

const router = Router();

router.post(
  "/register",
  registerLimiter,
  registerValidation(),
  validationPassword(),
  handleValidationErrors,
  registerUser,
);
router.post(
  "/login",
  loginLimiter,
  loginValidation(),
  handleValidationErrors,
  login,
);
router.post(
  "/verify-email",
  verifyEmailLimiter,
  verifyEmailValidation(),
  verifyEmail,
);
router.get("/me", authenticate, getMe);
router.post("/logout", logout);

export default router;
