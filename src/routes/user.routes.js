import { Router } from "express";
import {
  getUsers,
  getUserById,
  updateProfile,
  changeRole,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { authorizeRoles } from "../middlewares/authorize.js";
import { writeLimiter } from "../middlewares/rateLimit.js";
import { ROLES } from "../config/roles.js";
import {
  userIdValidator,
  updateProfileValidators,
  changeRoleValidators,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

router.get("/", authenticate, authorizeRoles(ROLES.SUPERADMIN), getUsers);
router.get(
  "/:id",
  authenticate,
  authorizeRoles(ROLES.SUPERADMIN),
  userIdValidator,
  handleValidationErrors,
  getUserById,
);
router.patch(
  "/profile",
  writeLimiter,
  authenticate,
  updateProfileValidators,
  handleValidationErrors,
  updateProfile,
);
router.patch(
  "/:id/role",
  writeLimiter,
  authenticate,
  authorizeRoles(ROLES.SUPERADMIN),
  userIdValidator,
  changeRoleValidators,
  handleValidationErrors,
  changeRole,
);

export default router;