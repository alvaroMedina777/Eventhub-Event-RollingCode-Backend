import { Router } from "express";
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByOrganizer,
} from "../controllers/event.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { authorizeRoles } from "../middlewares/authorize.js";
import { isEventOwner } from "../middlewares/ownership.js";
import { writeLimiter } from "../middlewares/rateLimit.js";
import { ROLES } from "../config/roles.js";
import {
  createEventValidators,
  updateEventValidators,
  getEventsValidators,
  eventIdValidator,
  organizerIdValidator,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

// crear evento: solo organizador o superadmin
router.post(
  "/",
  writeLimiter,
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  createEventValidators,
  handleValidationErrors,
  createEvent,
);

// listado y detalle públicos
router.get("/", getEventsValidators, handleValidationErrors, getEvents);
router.get(
  "/organizer/:id",
  organizerIdValidator,
  handleValidationErrors,
  getEventsByOrganizer,
);
router.get("/:id", eventIdValidator, handleValidationErrors, getEventById);

// actualizar y desactivar: solo el dueño o superadmin
router.patch(
  "/:id",
  writeLimiter,
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  eventIdValidator,
  updateEventValidators,
  handleValidationErrors,
  isEventOwner,
  updateEvent,
);
router.delete(
  "/:id",
  writeLimiter,
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  eventIdValidator,
  handleValidationErrors,
  isEventOwner,
  deleteEvent,
);

export default router;
