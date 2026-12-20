import nodemailer from 'nodemailer';

const port = Number(process.env.EMAIL_PORT);

export const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure: port === 465,
    auth: process.env.EMAIL_USER
        ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        : undefined,
});

export const sendVerificationEmail = async (
    email,
    username,
    verificationCode
) => {
    const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: "Verifica tu email en nuestra aplicación",
        html: `<h2>${username} - Bienvenido a nuestro sitio!</h2>
      <p>Tu codigo de verificación es:</p>
      <h1 style="font-size: 32px; letter-spacing: 5px; color: #6f4caf; margin: 20px 0;">${verificationCode}</h1>
      <p>Este código expira en 15 minutos.</p>
      <p>Si no creaste una cuenta en nuestra app, ignora este email.</p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email de verificación enviado a ${email}`);
};
