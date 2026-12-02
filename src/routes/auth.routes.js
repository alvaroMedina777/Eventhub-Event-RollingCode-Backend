import { Router } from "express";
import {
  getUsers,
  registerUser,
  login,
  verifyEmail,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { authorizeRoles } from "../middlewares/authorize.js";
import { ROLES } from "../config/roles.js";

const router = Router();

// protegida: solo SuperAdmin puede listar usuarios
router.get("/", authenticate, authorizeRoles(ROLES.SUPERADMIN), getUsers);

// públicas
router.post("/register", registerUser);
router.post("/login", login);
router.post("/verify-email", verifyEmail);

export default router;
