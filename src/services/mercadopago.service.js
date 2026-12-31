import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const MP_API_URL = "https://api.mercadopago.com";

const request = async (path, options = {}) => {
  if (!env.mpAccessToken) {
    throw new AppError("Mercado Pago no está configurado", 503);
  }

  try {
    return await fetch(`${MP_API_URL}${path}`, {
      ...options,
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${env.mpAccessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new AppError("No pudimos conectar con Mercado Pago", 502);
  }
};

export const createMercadoPagoPreference = async ({ purchase, event }) => {
  if (!env.apiUrl || !env.frontUrl) {
    throw new AppError("Faltan configurar las URLs de Mercado Pago", 503);
  }

  const now = new Date();
  const panelUrl = `${env.frontUrl}/panel?compra=${purchase._id}`;
  const response = await request("/checkout/preferences", {
    method: "POST",
    body: JSON.stringify({
      items: [
        {
          id: event._id.toString(),
          title: `${event.title} (${purchase.quantity} ${
            purchase.quantity === 1 ? "entrada" : "entradas"
          })`.slice(0, 256),
          quantity: 1,
          unit_price: purchase.totalPrice,
          currency_id: "ARS",
        },
      ],
      external_reference: purchase._id.toString(),
      notification_url: `${env.apiUrl}/api/purchases/webhook`,
      back_urls: {
        success: panelUrl,
        pending: panelUrl,
        failure: panelUrl,
      },
      auto_return: "approved",
      expires: true,
      expiration_date_from: now.toISOString(),
      expiration_date_to: purchase.expiresAt.toISOString(),
    }),
  });

  if (!response.ok) {
    throw new AppError("No pudimos iniciar el pago con Mercado Pago", 502);
  }

  const data = await response.json().catch(() => null);
  let checkoutUrl;

  try {
    checkoutUrl = new URL(data?.init_point);
  } catch {
    throw new AppError("Mercado Pago no devolvió un checkout válido", 502);
  }

  if (
    !data?.id ||
    (checkoutUrl.protocol !== "https:" && checkoutUrl.protocol !== "http:")
  ) {
    throw new AppError("Mercado Pago no devolvió un checkout válido", 502);
  }

  return {
    preferenceId: String(data.id),
    checkoutUrl: data.init_point,
  };
};

export const getMercadoPagoPayment = async (paymentId) => {
  const response = await request(`/v1/payments/${paymentId}`);

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new AppError("No pudimos consultar el pago en Mercado Pago", 502);
  }

  return response.json().catch(() => null);
};

export const expireMercadoPagoPreference = async (preferenceId) => {
  const now = new Date();
  const response = await request(
    `/checkout/preferences/${encodeURIComponent(preferenceId)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        expires: true,
        expiration_date_from: new Date(now.getTime() - 60000).toISOString(),
        expiration_date_to: now.toISOString(),
      }),
    },
  );

  if (!response.ok) {
    throw new AppError("No pudimos vencer la preferencia de pago", 502);
  }
};
