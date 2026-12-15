import { Router } from "express";
import { createPurchase } from "../controllers/purchase.controller.js";
import { authenticate } from "../middlewares/auth.js";
import {
  createPurchaseValidators,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

router.post(
  "/",
  authenticate,
  createPurchaseValidators,
  handleValidationErrors,
  createPurchase,
);

export default router;
