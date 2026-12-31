import * as purchaseService from "../services/purchase.service.js";

export const createPurchase = async (req, res) => {
  const { purchase, checkoutUrl } = await purchaseService.createPurchase({
    eventId: req.body.eventId,
    quantity: req.body.quantity,
    userId: req.user._id,
  });

  return res.status(201).json({
    ok: true,
    message: "Compra creada correctamente",
    purchase,
    checkoutUrl,
  });
};

export const cancelPurchase = async (req, res) => {
  const purchase = await purchaseService.cancelPurchase({
    purchaseId: req.params.id,
    userId: req.user._id,
  });

  return res.status(200).json({
    ok: true,
    message: "Compra cancelada correctamente",
    purchase,
  });
};

export const getPurchases = async (req, res) => {
  const purchases = await purchaseService.getPurchases(req.user._id);

  return res.status(200).json({
    ok: true,
    purchases,
  });
};

export const mercadoPagoWebhook = async (req, res) => {
  const type = [req.query.type, req.body?.type].find(
    (value) => typeof value === "string",
  );

  if (type && type !== "payment") {
    return res.status(200).json({ ok: true });
  }

  const rawPaymentId =
    req.query["data.id"] ??
    req.query.data?.id ??
    req.body?.data?.id;

  const paymentId =
    typeof rawPaymentId === "string" || typeof rawPaymentId === "number"
      ? String(rawPaymentId)
      : "";

  if (!/^\d{1,20}$/.test(paymentId)) {
    return res.status(200).json({ ok: true });
  }

  await purchaseService.processMercadoPagoWebhook(paymentId);

  return res.status(200).json({ ok: true });
};
