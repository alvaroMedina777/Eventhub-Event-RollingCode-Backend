import { env } from "../config/env.js";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const EMAIL_FONT =
  "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";

const purchaseDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Argentina/Buenos_Aires",
});

const purchasePriceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

const formatPurchaseDate = (date) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? ""
    : purchaseDateFormatter.format(parsed);
};

const sendEmail = async ({ to, subject, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_REMITENTE;

  if (!apiKey || !senderEmail) {
    throw new Error(
      "Faltan las variables de entorno BREVO_API_KEY o EMAIL_REMITENTE",
    );
  }

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "TICKETO", email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Error al enviar correo (${response.status}): ${detail}`);
  }
};

export const sendPurchaseEmail = async ({
  email,
  username,
  eventTitle,
  eventDate,
  eventLocation,
  quantity,
  totalPrice,
}) => {
  const safeUsername = escapeHtml(username);
  const safeEventTitle = escapeHtml(eventTitle);
  const safeEventDate = escapeHtml(formatPurchaseDate(eventDate));
  const safeEventLocation = escapeHtml(eventLocation);
  const quantityText = `${quantity} ${Number(quantity) === 1 ? "entrada" : "entradas"}`;
  const safeQuantity = escapeHtml(quantityText);
  const safeTotal = escapeHtml(purchasePriceFormatter.format(totalPrice));
  const panelUrl = escapeHtml(`${env.frontUrl}/panel`);
  const subjectEvent = String(eventTitle ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>Compra confirmada</title>
  </head>
  <body bgcolor="#0a0a0a" style="margin:0;padding:0;background-color:#0a0a0a;font-family:${EMAIL_FONT};color:#f5f5f5;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0a0a0a" style="background-color:#0a0a0a;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;">
            <tr>
              <td style="padding:0 4px 28px 4px;font-family:${EMAIL_FONT};">
                <span style="font-size:18px;line-height:1;font-weight:800;letter-spacing:-0.02em;color:#f5f5f5;">TICKETO</span>
              </td>
            </tr>
            <tr>
              <td style="padding:0 4px 26px 4px;font-family:${EMAIL_FONT};">
                <h1 style="margin:0 0 12px 0;font-size:30px;line-height:1.12;font-weight:800;letter-spacing:-0.03em;color:#f5f5f5;">Tu compra está confirmada</h1>
                <p style="margin:0;font-size:15px;line-height:1.6;color:#a1a1a1;">Hola, ${safeUsername}. Te enviamos el detalle de tu entrada.</p>
              </td>
            </tr>
            <tr>
              <td style="font-family:${EMAIL_FONT};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#111111" style="width:100%;background-color:#111111;border:1px solid #3c3c3c;border-radius:24px;border-collapse:separate;border-spacing:0;">
                  <tr>
                    <td style="padding:30px 28px 24px 28px;font-family:${EMAIL_FONT};">
                      <p style="margin:0 0 10px 0;font-size:11px;line-height:1.4;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#f5f5f5;">Entrada confirmada</p>
                      <h2 style="margin:0;font-size:22px;line-height:1.25;font-weight:800;letter-spacing:-0.02em;color:#f5f5f5;">${safeEventTitle}</h2>
                      <p style="margin:18px 0 0 0;font-size:13px;line-height:1.6;color:#a1a1a1;"><span style="display:block;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#a1a1a1;">Fecha</span>${safeEventDate}</p>
                      <p style="margin:12px 0 0 0;font-size:13px;line-height:1.6;color:#a1a1a1;"><span style="display:block;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#a1a1a1;">Lugar</span>${safeEventLocation}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:0 28px;font-size:0;line-height:0;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px dashed #3c3c3c;height:0;font-size:0;line-height:0;">&nbsp;</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td bgcolor="#7400b8" style="padding:20px 28px 22px 28px;background-color:#7400b8;background-image:linear-gradient(160deg,#7400b8 0%,#5e60ce 52%,#4ea8de 100%);border-radius:0 0 24px 24px;font-family:${EMAIL_FONT};">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td align="left" valign="top" style="font-family:${EMAIL_FONT};">
                            <p style="margin:0;font-size:10px;line-height:1.4;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#f5f5f5;">Cantidad</p>
                            <p style="margin:5px 0 0 0;font-size:18px;line-height:1.2;font-weight:800;letter-spacing:-0.02em;color:#f5f5f5;">${safeQuantity}</p>
                          </td>
                          <td align="right" valign="top" style="font-family:${EMAIL_FONT};">
                            <p style="margin:0;font-size:10px;line-height:1.4;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#f5f5f5;">Total</p>
                            <p style="margin:5px 0 0 0;font-size:22px;line-height:1.2;font-weight:800;letter-spacing:-0.03em;color:#f5f5f5;">${safeTotal}</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 4px 0 4px;font-family:${EMAIL_FONT};">
                <a href="${panelUrl}" style="display:inline-block;padding:15px 24px;border-radius:999px;background-color:#7400b8;color:#f5f5f5;font-size:14px;line-height:1;font-weight:600;letter-spacing:-0.01em;text-decoration:none;">Ver mis entradas</a>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 4px 0 4px;font-family:${EMAIL_FONT};">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#a1a1a1;">TICKETO · Entradas para tus próximos eventos.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  await sendEmail({
    to: email,
    subject: `Confirmación de compra: ${subjectEvent}`,
    html,
  });
};

export const sendVerificationEmail = async (email, username, verificationCode) => {
  const safeUsername = escapeHtml(username);

  await sendEmail({
    to: email,
    subject: "Verifica tu email en nuestra aplicación",
    html: `<h2>${safeUsername} - Bienvenido a nuestro sitio!</h2>
      <p>Tu código de verificación es:</p>
      <h1 style="font-size: 32px; letter-spacing: 5px; color: #6f4caf; margin: 20px 0;">${verificationCode}</h1>
      <p>Este código expira en 15 minutos.</p>
      <p>Si no creaste una cuenta en nuestra app, ignora este email.</p>`,
  });
};
