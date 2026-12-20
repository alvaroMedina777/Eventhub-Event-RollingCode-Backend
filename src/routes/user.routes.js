import { Router } from "express";
import { getUsers, getUserById, updateProfile, changeRole} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.js"
import { authorizeRoles } from "../middlewares/authorize.js";
import { ROLES } from "../config/roles.js";

const router = Router();

router.get("/", authenticate, authorizeRoles(ROLES.SUPERADMIN), getUsers);
router.get("/:id", authenticate, authorizeRoles(ROLES.SUPERADMIN), getUserById);
router.patch("/profile", authenticate, updateProfile);
router.patch("/:id/role", authenticate, authorizeRoles(ROLES.SUPERADMIN), changeRole);

export default router;