import { enviarCorreo } from "../helpers/enviarCorreo.js";

export const sendVerificationEmail = async (
    email,
    username,
    verificationCode
) => {
    const html = `<h2>${username} - Bienvenido a nuestro sitio!</h2>
      <p>Tu codigo de verificación es:</p>
      <h1 style="font-size: 32px; letter-spacing: 5px; color: #6f4caf; margin: 20px 0;">${verificationCode}</h1>
      <p>Este código expira en 15 minutos.</p>
      <p>Si no creaste una cuenta en nuestra app, ignora este email.</p>`;

      await enviarCorreo({
        destinatario: email,
        asunto: "Verificación de cuenta",
        html: html,
      });

    console.log(`Email de verificación enviado a ${email}`);
};
