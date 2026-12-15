import Event from "../models/Event.js";
import Purchase from "../models/Purchase.js";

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
