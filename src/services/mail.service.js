const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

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
