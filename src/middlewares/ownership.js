import Event from "../models/Event.js";
import { ROLES } from "../config/roles.js";

export const isEventOwner = async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({
      ok: false,
      message: "Evento no encontrado",
    });
  }

  if (
    req.user.role !== ROLES.SUPERADMIN &&
    !event.createdBy.equals(req.user._id)
  ) {
    return res.status(403).json({
      ok: false,
      message: "No tenés permisos para modificar este evento",
    });
  }

  req.event = event;
  next();
};
