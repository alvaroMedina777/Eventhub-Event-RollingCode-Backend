import Event from "../models/Event.js";
import Purchase from "../models/Purchase.js";
import { AppError } from "../utils/AppError.js";

export const createPurchase = async ({ eventId, quantity, userId }) => {
  const quantityNumber = Number(quantity);
  const event = await Event.findById(eventId);

  if (!event || !event.isActive) {
    throw new AppError("Evento no encontrado", 404);
  }

  if (event.date <= new Date()) {
    throw new AppError(
      "No se pueden comprar entradas para un evento que ya pasó",
      400,
    );
  }

  if (event.availableTickets < quantityNumber) {
    throw new AppError(
      "No hay entradas suficientes para esta compra",
      409,
    );
  }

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
    throw new AppError(
      "No hay entradas suficientes para esta compra",
      409,
    );
  }

  const totalPrice =
    Math.round(updatedEvent.price * quantityNumber * 100) / 100;

  try {
    return await Purchase.create({
      user: userId,
      event: updatedEvent._id,
      quantity: quantityNumber,
      totalPrice,
      status: "pending",
    });
  } catch (error) {
    await Event.findByIdAndUpdate(eventId, {
      $inc: { availableTickets: quantityNumber },
    });
    throw error;
  }
};

export const cancelPurchase = async ({ purchaseId, userId }) => {
  const purchase = await Purchase.findById(purchaseId);

  if (!purchase) {
    throw new AppError("Compra no encontrada", 404);
  }

  if (!purchase.user.equals(userId)) {
    throw new AppError("No podés cancelar una compra que no es tuya", 403);
  }

  const cancelled = await Purchase.findOneAndUpdate(
    { _id: purchase._id, user: userId, status: "pending" },
    { $set: { status: "cancelled" } },
    { new: true },
  );

  if (!cancelled) {
    throw new AppError("Solo se pueden cancelar compras pendientes", 400);
  }

  await Event.findByIdAndUpdate(purchase.event, {
    $inc: { availableTickets: purchase.quantity },
  });

  return cancelled;
};

export const getPurchases = async (userId) => {
  return Purchase.find({ user: userId })
    .populate("event", "title date location price image")
    .sort({ createdAt: -1 });
};
