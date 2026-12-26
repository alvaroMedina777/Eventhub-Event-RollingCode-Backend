import { transporter } from "../config/nodemailer.js";

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });

export const sendVerificationEmail = async (email, username, verificationCode) => {
  const safeUsername = escapeHtml(username);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: "Verifica tu email en nuestra aplicación",
    html: `<h2>${safeUsername} - Bienvenido a nuestro sitio!</h2>
      <p>Tu código de verificación es:</p>
      <h1 style="font-size: 32px; letter-spacing: 5px; color: #6f4caf; margin: 20px 0;">${verificationCode}</h1>
      <p>Este código expira en 15 minutos.</p>
      <p>Si no creaste una cuenta en nuestra app, ignora este email.</p>`,
  });

  console.log(`Email de verificación enviado a ${email}`);
};
