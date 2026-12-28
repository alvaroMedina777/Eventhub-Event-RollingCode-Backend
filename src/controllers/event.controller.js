import Event from "../models/Event.js";
import { AppError } from "../utils/AppError.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORT_FIELDS = new Set(["date", "price", "title", "createdAt"]);

const UPDATABLE_FIELDS = [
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

const buildEventSort = (query) => {
  const field = SORT_FIELDS.has(query.sort) ? query.sort : "date";
  const direction = query.order === "desc" ? -1 : 1;

  return { [field]: direction, _id: 1 };
};

const parseOptionalNumber = (value) => {
  if (value === undefined || value === "") return undefined;

  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const parseFilterDate = (value, endOfDay = false) => {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }

  return date;
};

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

  const minPrice = parseOptionalNumber(query.minPrice);
  const maxPrice = parseOptionalNumber(query.maxPrice);

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const dateFrom = parseFilterDate(query.dateFrom);
  const dateTo = parseFilterDate(query.dateTo, true);

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = dateFrom;
    if (dateTo) filter.date.$lte = dateTo;
  }

  return filter;
};

export const createEvent = async (req, res) => {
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
};

export const getEvents = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = buildEventFilter(req.query);

  const [total, events] = await Promise.all([
    Event.countDocuments(filter),
    Event.find(filter).sort(buildEventSort(req.query)).skip(skip).limit(limit),
  ]);

  const pages = Math.ceil(total / limit);

  return res.status(200).json({
    ok: true,
    total,
    page,
    limit,
    pages,
    hasNextPage: page < pages,
    hasPrevPage: page > 1,
    events,
  });
};

export const getEventById = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event || !event.isActive) {
    throw new AppError("Evento no encontrado", 404);
  }

  return res.status(200).json({
    ok: true,
    event,
  });
};

export const updateEvent = async (req, res) => {
  const event = req.event;

  if (!event) {
    throw new AppError("Evento no encontrado", 404);
  }

  UPDATABLE_FIELDS.forEach((field) => {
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
};

export const deleteEvent = async (req, res) => {
  const event = req.event;

  if (!event) {
    throw new AppError("Evento no encontrado", 404);
  }

  event.isActive = false;
  await event.save();

  return res.status(200).json({
    ok: true,
    message: "Evento desactivado correctamente",
    event,
  });
};

export const getEventsByOrganizer = async (req, res) => {
  const events = await Event.find({
    createdBy: req.params.id,
    isActive: true,
  });

  return res.status(200).json({
    ok: true,
    events,
  });
};
