import * as purchaseService from "../services/purchase.service.js";

export const createPurchase = async (req, res) => {
  const purchase = await purchaseService.createPurchase({
    eventId: req.body.eventId,
    quantity: req.body.quantity,
    userId: req.user._id,
  });

  return res.status(201).json({
    ok: true,
    message: "Compra creada correctamente",
    purchase,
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
