import { Router } from "express";
import { registerUser, login, verifyEmail, logout, getMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", login);
router.post("/verify-email", verifyEmail);
router.get("/me", authenticate, getMe);
router.post("/logout", logout);


export default router;
