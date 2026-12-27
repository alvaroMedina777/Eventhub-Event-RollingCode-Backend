import Event from "../models/Event.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parsePagination = (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    50,
  );

  return { page, limit, skip: (page - 1) * limit };
};

const buildEventFilter = (query) => {
  const filter = { isActive: true };
  const search = query.search?.trim();
  const category = query.category?.trim();

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { title: regex },
      { description: regex },
      { location: regex },
    ];
  }

  if (category) {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }

  return filter;
};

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
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildEventFilter(req.query);

    const [total, events] = await Promise.all([
      Event.countDocuments(filter),
      Event.find(filter).skip(skip).limit(limit),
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
