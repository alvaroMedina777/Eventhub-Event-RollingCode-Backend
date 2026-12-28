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
import { ROLES } from "../config/roles.js";
import {
  createEventValidators,
  updateEventValidators,
  getEventsValidators,
  handleValidationErrors,
} from "../middlewares/validators.js";

const router = Router();

// crear evento: solo organizador o superadmin
router.post(
  "/",
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  createEventValidators,
  handleValidationErrors,
  createEvent,
);

// listado y detalle públicos
router.get("/", getEventsValidators, handleValidationErrors, getEvents);
router.get("/organizer/:id", getEventsByOrganizer);
router.get("/:id", getEventById);

// actualizar y desactivar: solo el dueño o superadmin
router.patch(
  "/:id",
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  updateEventValidators,
  handleValidationErrors,
  isEventOwner,
  updateEvent,
);
router.delete(
  "/:id",
  authenticate,
  authorizeRoles(ROLES.ORGANIZADOR, ROLES.SUPERADMIN),
  isEventOwner,
  deleteEvent,
);

export default router;
