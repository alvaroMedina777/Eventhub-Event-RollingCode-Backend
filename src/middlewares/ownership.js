import Event from "../models/Event.js";
import { ROLES } from "../config/roles.js";
import { AppError } from "../utils/AppError.js";

export const isEventOwner = async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    throw new AppError("Evento no encontrado", 404);
  }

  if (
    req.user.role !== ROLES.SUPERADMIN &&
    !event.createdBy.equals(req.user._id)
  ) {
    throw new AppError("No tenés permisos para modificar este evento", 403);
  }

  req.event = event;
  next();
};
