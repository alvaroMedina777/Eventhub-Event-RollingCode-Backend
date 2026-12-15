import { Router } from "express";
import {
  getUsers,
  registerUser,
  login,
  verifyEmail,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.js";
import {
  handleValidationErrors,
  loginValidation,
  registerValidation,
  validationPassword,
} from "../middlewares/validators.js";

const router = Router();

router.get("/", authenticate, getUsers);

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
  validationPassword(),
  handleValidationErrors,
  login,
);
router.post("/verify-email", verifyEmail);

export default router;
