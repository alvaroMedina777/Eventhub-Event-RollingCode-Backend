import { Router } from "express";
import {
  createPurchase,
  cancelPurchase,
  getPurchases,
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
router.get("/me", authenticate, getPurchases);
router.patch("/:id/cancel", authenticate, cancelPurchase);

export default router;
