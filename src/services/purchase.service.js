import { randomUUID } from "crypto";
import { isValidObjectId } from "mongoose";
import { env } from "../config/env.js";
import Event from "../models/Event.js";
import Purchase from "../models/Purchase.js";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { sendPurchaseEmail } from "./mail.service.js";
import {
  createMercadoPagoPreference,
  expireMercadoPagoPreference,
  getMercadoPagoPayment,
} from "./mercadopago.service.js";

const PAYMENT_EXPIRATION_MS = 30 * 60 * 1000;

const restoreStock = async (eventId, quantity) => {
  await Event.findByIdAndUpdate(eventId, {
    $inc: { availableTickets: quantity },
  });
};

const releasePendingPurchase = async (purchaseId) => {
  const cancelled = await Purchase.findOneAndUpdate(
    { _id: purchaseId, status: "pending" },
    { $set: { status: "cancelled" } },
    { new: true },
  );

  if (!cancelled) return null;

  await restoreStock(cancelled.event, cancelled.quantity);
  return cancelled;
};

const ensureTickets = async (purchase) => {
  const operations = Array.from({ length: purchase.quantity }, (_, index) => {
    const number = index + 1;

    return {
      updateOne: {
        filter: { purchase: purchase._id, number },
        update: {
          $setOnInsert: {
            purchase: purchase._id,
            event: purchase.event,
            user: purchase.user,
            number,
            code: randomUUID(),
            status: "valid",
          },
        },
        upsert: true,
      },
    };
  });

  try {
    await Ticket.bulkWrite(operations, { ordered: false });
  } catch (error) {
    const duplicates =
      error?.code === 11000 ||
      (Array.isArray(error?.writeErrors) &&
        error.writeErrors.length > 0 &&
        error.writeErrors.every((item) => item.code === 11000));

    if (!duplicates) throw error;
  }
};

const sendPurchaseConfirmation = async (purchase) => {
  try {
    const [buyer, event] = await Promise.all([
      User.findById(purchase.user).select("username email"),
      Event.findById(purchase.event).select("title date location"),
    ]);

    if (!buyer?.email || !event) return;

    await sendPurchaseEmail({
      email: buyer.email,
      username: buyer.username,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location,
      quantity: purchase.quantity,
      totalPrice: purchase.totalPrice,
    });
  } catch (error) {
    console.error(
      "No se pudo enviar el email de compra:",
      error.message,
    );
  }
};

const completePurchase = async (purchase, paymentId) => {
  const completed = await Purchase.findOneAndUpdate(
    { _id: purchase._id, status: "pending" },
    {
      $set: {
        status: "completed",
        ...(paymentId ? { mpPaymentId: String(paymentId) } : {}),
      },
    },
    { new: true },
  );

  const current =
    completed ||
    (await Purchase.findOne({ _id: purchase._id, status: "completed" }));

  if (!current) return null;

  await ensureTickets(current);

  if (completed) {
    await sendPurchaseConfirmation(completed);
  }

  return current;
};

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

  if (event.price > 0) {
    if (!env.mpAccessToken && env.isProduction) {
      throw new AppError("Los pagos online no están disponibles", 503);
    }

    if (env.mpAccessToken && (!env.apiUrl || !env.frontUrl)) {
      throw new AppError("Los pagos online no están configurados", 503);
    }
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
  const usesMercadoPago = totalPrice > 0 && Boolean(env.mpAccessToken);

  let purchase;
  try {
    purchase = await Purchase.create({
      user: userId,
      event: updatedEvent._id,
      quantity: quantityNumber,
      totalPrice,
      status: "pending",
      ...(usesMercadoPago
        ? { expiresAt: new Date(Date.now() + PAYMENT_EXPIRATION_MS) }
        : {}),
    });
  } catch (error) {
    await restoreStock(eventId, quantityNumber);
    throw error;
  }

  if (totalPrice === 0 || !usesMercadoPago) {
    const completed = await completePurchase(purchase);
    return { purchase: completed, checkoutUrl: null };
  }

  let preferenceId;
  try {
    const preference = await createMercadoPagoPreference({
      purchase,
      event: updatedEvent,
    });
    preferenceId = preference.preferenceId;

    const updated = await Purchase.findByIdAndUpdate(
      purchase._id,
      { $set: { mpPreferenceId: preferenceId } },
      { new: true },
    );

    if (!updated) {
      throw new AppError("No pudimos guardar la preferencia de pago", 500);
    }

    return { purchase: updated, checkoutUrl: preference.checkoutUrl };
  } catch (error) {
    if (preferenceId) {
      try {
        await expireMercadoPagoPreference(preferenceId);
      } catch {
        // la compra se cancela igual y el webhook no puede completarla
      }
    }
    await releasePendingPurchase(purchase._id);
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

  if (purchase.status !== "pending") {
    throw new AppError("Solo se pueden cancelar compras pendientes", 400);
  }

  if (purchase.mpPreferenceId) {
    await expireMercadoPagoPreference(purchase.mpPreferenceId);
  }

  const cancelled = await releasePendingPurchase(purchase._id);

  if (!cancelled) {
    throw new AppError("Solo se pueden cancelar compras pendientes", 400);
  }

  return cancelled;
};

export const processMercadoPagoWebhook = async (paymentId) => {
  if (!env.mpAccessToken) return;

  const payment = await getMercadoPagoPayment(paymentId);

  if (!payment || payment.status !== "approved") return;
  if (payment.currency_id !== "ARS") return;

  const purchaseId = payment.external_reference;
  if (typeof purchaseId !== "string" || !isValidObjectId(purchaseId)) return;

  const purchase = await Purchase.findById(purchaseId);
  if (!purchase || purchase.status === "cancelled") return;

  const paidAmount = Number(payment.transaction_amount);
  const expectedAmount = Number(purchase.totalPrice);

  if (
    !Number.isFinite(paidAmount) ||
    !Number.isFinite(expectedAmount) ||
    Math.round(paidAmount * 100) !== Math.round(expectedAmount * 100)
  ) {
    return;
  }

  await completePurchase(purchase, paymentId);
};

export const expirePendingPurchases = async () => {
  const now = new Date();
  const cutoff = new Date(now.getTime() - PAYMENT_EXPIRATION_MS);

  const expired = await Purchase.find({
    status: "pending",
    $or: [
      { expiresAt: { $lte: now } },
      { expiresAt: { $exists: false }, createdAt: { $lte: cutoff } },
    ],
  })
    .select("_id mpPreferenceId")
    .limit(50);

  await Promise.all(
    expired.map(async (purchase) => {
      if (purchase.mpPreferenceId) {
        try {
          await expireMercadoPagoPreference(purchase.mpPreferenceId);
        } catch {
          // la preferencia ya vence sola aunque Mercado Pago rechace el cambio
        }
      }

      await releasePendingPurchase(purchase._id);
    }),
  );
};

export const getPurchases = async (userId) => {
  return Purchase.find({ user: userId })
    .populate("event", "title date location price image")
    .sort({ createdAt: -1 });
};
