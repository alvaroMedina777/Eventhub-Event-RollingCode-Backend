import Event from "../models/Event.js";

//crear evento
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      price,
      capacity,
      availableTickets,
      image,
      category,
    } = req.body;

    const event = new Event({
      title,
      description,
      date,
      location,
      price,
      capacity,
      availableTickets,
      image,
      category,
      createdBy: req.user._id,
    });

    await event.save();

    return res.status(201).json({
      ok: true,
      message: "Evento creado correctamente",
      event,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: "Los datos del evento son inválidos",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al crear el evento",
    });
  }
};

//listar eventos activos
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ isActive: true });

    return res.status(200).json({
      ok: true,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error al obtener los eventos",
    });
  }
};

//obtener un evento por id
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event || !event.isActive) {
      return res.status(404).json({
        ok: false,
        message: "Evento no encontrado",
      });
    }

    return res.status(200).json({
      ok: true,
      event,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de evento inválido",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el evento",
    });
  }
};
