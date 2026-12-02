import { Router } from "express";
import { getUsers, changeRole } from "../controllers/user.controller.js";
import auth from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";

const router = Router();

// solo el superadmin ve usuarios y cambia roles, nadien mas
router.get("/", auth, authorize("SuperAdmin"), getUsers);
router.patch("/:id/role", auth, authorize("SuperAdmin"), changeRole);

export default router;
