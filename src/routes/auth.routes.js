import { Router } from "express";
import { getUsers, registerUser, login, verifyEmail } from "../controllers/auth.controller.js";

const router = Router();

router.get("/", getUsers);
router.post("/register", registerUser);
router.post("/login", login);
router.post("/verify-email", verifyEmail);


export default router;
