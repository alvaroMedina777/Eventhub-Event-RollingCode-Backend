import { Router } from "express";
import fileUpload from "express-fileupload";
import { authenticate } from "../middlewares/auth.js";
import { authorizeRoles } from "../middlewares/authorize.js";
import { isEventOwner } from "../middlewares/ownership.js";
import { writeLimiter } from "../middlewares/rateLimit.js";
import { ROLES } from "../config/roles.js";
import {
  eventIdValidator,
  handleValidationErrors,
  validateImageFile,
} from "../middlewares/validators.js";
import { updateEventImage } from "../controllers/upload.controller.js";

const router = Router();

router.put(
  "/:id",
  writeLimiter,
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  fileUpload({
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    abortOnLimit: true,
    // express-fileupload envía este string tal cual como cuerpo del 413.
    responseOnLimit: JSON.stringify({
      ok: false,
      message: "La imagen no puede superar los 5 MB",
    }),
  }),
  eventIdValidator,
  handleValidationErrors,
  validateImageFile,
  isEventOwner,
  updateEventImage,
);

export default router;
