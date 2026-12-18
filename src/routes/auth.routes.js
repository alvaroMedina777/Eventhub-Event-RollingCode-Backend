import { Router } from "express";
import {
  registerUser,
  login,
  verifyEmail,
  logout,
} from "../controllers/auth.controller.js";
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
  registerValidation(),
  validationPassword(),
  handleValidationErrors,
  registerUser,
);
router.post(
  "/login",
  loginValidation(),
  handleValidationErrors,
  login,
);
router.post("/verify-email", verifyEmailValidation(), verifyEmail);
router.post("/logout", logout);

export default router;
