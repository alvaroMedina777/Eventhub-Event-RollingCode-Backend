import Event from "../models/Event.js";
import Purchase from "../models/Purchase.js";

const ALLOWED_TRANSITIONS = {
  pending: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

// cambia el estado de una compra respetando las transiciones permitidas
export const changePurchaseStatus = async (purchase, status) => {
  if (!ALLOWED_TRANSITIONS[purchase.status]?.includes(status)) {
    return null;
  }

  purchase.status = status;
  await purchase.save();
  return purchase;
};

//crear compra
export const createPurchase = async (req, res) => {
  const { eventId, quantity } = req.body;
  const quantityNumber = Number(quantity);

  try {
    const event = await Event.findById(eventId);

    if (!event || !event.isActive) {
      return res.status(404).json({
        ok: false,
        message: "Evento no encontrado",
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        ok: false,
        message: "No se pueden comprar entradas para un evento que ya pasó",
      });
    }

    if (event.availableTickets < quantityNumber) {
      return res.status(409).json({
        ok: false,
        message: "No hay entradas suficientes para esta compra",
      });
    }

    // descontamos el stock de forma atómica para evitar sobreventa
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        isActive: true,
        availableTickets: { $gte: quantityNumber },
      },
      { $inc: { availableTickets: -quantityNumber } },
      { new: true },
    );

    if (!updatedEvent) {
      return res.status(409).json({
        ok: false,
        message: "No hay entradas suficientes para esta compra",
      });
    }

    // el total siempre se calcula desde el precio guardado en la base de datos
    const totalPrice =
      Math.round(updatedEvent.price * quantityNumber * 100) / 100;

    let purchase;
    try {
      purchase = await Purchase.create({
        user: req.user._id,
        event: updatedEvent._id,
        quantity: quantityNumber,
        totalPrice,
        status: "pending",
      });
    } catch (error) {
      // si no se pudo guardar la compra, devolvemos las entradas descontadas
      await Event.findByIdAndUpdate(eventId, {
        $inc: { availableTickets: quantityNumber },
      });
      throw error;
    }

    return res.status(201).json({
      ok: true,
      message: "Compra creada correctamente",
      purchase,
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
        message: "Los datos de la compra son inválidos",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al crear la compra",
    });
  }
};

//cancelar compra y devolver las entradas al evento
export const cancelPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);

    if (!purchase) {
      return res.status(404).json({
        ok: false,
        message: "Compra no encontrada",
      });
    }

    if (!purchase.user.equals(req.user._id)) {
      return res.status(403).json({
        ok: false,
        message: "No podés cancelar una compra que no es tuya",
      });
    }

    const cancelled = await changePurchaseStatus(purchase, "cancelled");

    if (!cancelled) {
      return res.status(400).json({
        ok: false,
        message: "Solo se pueden cancelar compras pendientes",
      });
    }

    await Event.findByIdAndUpdate(purchase.event, {
      $inc: { availableTickets: purchase.quantity },
    });

    return res.status(200).json({
      ok: true,
      message: "Compra cancelada correctamente",
      purchase: cancelled,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de compra inválido",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al cancelar la compra",
    });
  }
};

//obtener historial de compras del usuario autenticado
export const getPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.user._id })
      .populate("event", "title date location price image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      ok: true,
      purchases,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error al obtener las compras",
    });
  }
};
