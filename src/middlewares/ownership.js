import Event from "../models/Event.js";
import { ROLES } from "../config/roles.js";

// todavia no se usa: se enchufa en event.routes.js cuando hagamos la tarea de eventos jeje
export const isEventOwner = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ ok: false, msg: "evento no encontrado" });
    }

    // el superadmin puede tocar cualquier evento
    if (req.user.role === ROLES.SUPERADMIN) {
      req.event = event;
      return next();
    }

    // el organizador solo los suyos
    if (event.createdBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ ok: false, msg: "olee, este evento no es tuyo" });
    }

    req.event = event;
    next();
  } catch (error) {
    // Si el findById recibe un id mal formado, mongoose tira un CastError
    if (error.name === "CastError") {
      return res.status(400).json({ ok: false, msg: "ID de evento inválido" });
    }

    res.status(500).json({ ok: false, msg: "error al validar propiedad" });
  }
};
