import { Router } from "express";
import { sendConciergeMessage } from "../controllers/concierge.controller.js";
import { conciergeLimiter } from "../middlewares/rateLimit.js";
import {
  conciergeValidators,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

router.post(
  "/",
  conciergeLimiter,
  conciergeValidators,
  handleValidationErrors,
  sendConciergeMessage,
);

export default router;
