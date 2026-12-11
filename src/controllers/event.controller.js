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

//listar eventos activos con paginación y búsqueda global
export const getEvents = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const search = req.query.search?.trim();

    const filter = { isActive: true };

    if (search) {
      // escapamos los caracteres especiales para que el regex no rompa
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");

      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
      ];
    }

    const [total, events] = await Promise.all([
      Event.countDocuments(filter),
      Event.find(filter).skip((page - 1) * limit).limit(limit),
    ]);

    return res.status(200).json({
      ok: true,
      total,
      page,
      pages: Math.ceil(total / limit),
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

//actualizar evento
export const updateEvent = async (req, res) => {
  try {
    const event = req.event || (await Event.findById(req.params.id));

    if (!event) {
      return res.status(404).json({
        ok: false,
        message: "Evento no encontrado",
      });
    }

    const fields = [
      "title",
      "description",
      "date",
      "location",
      "price",
      "capacity",
      "availableTickets",
      "image",
      "category",
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();

    return res.status(200).json({
      ok: true,
      message: "Evento actualizado correctamente",
      event,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de evento inválido",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: "Los datos del evento son inválidos",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al actualizar el evento",
    });
  }
};

//desactivar evento
export const deleteEvent = async (req, res) => {
  try {
    const event = req.event || (await Event.findById(req.params.id));

    if (!event) {
      return res.status(404).json({
        ok: false,
        message: "Evento no encontrado",
      });
    }

    event.isActive = false;
    await event.save();

    return res.status(200).json({
      ok: true,
      message: "Evento desactivado correctamente",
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
      message: "Error al desactivar el evento",
    });
  }
};

//listar eventos activos de un organizador
export const getEventsByOrganizer = async (req, res) => {
  try {
    const events = await Event.find({
      createdBy: req.params.id,
      isActive: true,
    });

    return res.status(200).json({
      ok: true,
      events,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de organizador inválido",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los eventos del organizador",
    });
  }
};
