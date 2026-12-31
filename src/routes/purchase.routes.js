import { Router } from "express";
import {
  createPurchase,
  cancelPurchase,
  getPurchases,
  mercadoPagoWebhook,
} from "../controllers/purchase.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { writeLimiter } from "../middlewares/rateLimit.js";
import {
  createPurchaseValidators,
  purchaseIdValidator,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

router.post(
  "/",
  writeLimiter,
  authenticate,
  createPurchaseValidators,
  handleValidationErrors,
  createPurchase,
);
router.post("/webhook", mercadoPagoWebhook);
router.get("/me", authenticate, getPurchases);
router.patch(
  "/:id/cancel",
  writeLimiter,
  authenticate,
  purchaseIdValidator,
  handleValidationErrors,
  cancelPurchase,
);

export default router;
