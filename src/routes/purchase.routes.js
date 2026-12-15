import { Router } from "express";
import {
  createPurchase,
  cancelPurchase,
} from "../controllers/purchase.controller.js";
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
router.patch("/:id/cancel", authenticate, cancelPurchase);

export default router;
