import { Router } from "express";
import { registerUser, login, verifyEmail, logout } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", login);
router.post("/verify-email", verifyEmail);
router.post("/logout", logout);


export default router;
