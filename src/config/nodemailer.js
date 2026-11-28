import nodemailer from 'nodemailer';

export const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    })
}

export const sendVerificationEmail = async (
    email, 
    username, 
    verificationCode
) => {
    const transporter = createTransporter();

    const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verifica tu email en nuestra aplicación",
    html: `<h2>${username} - Bienvenido a nuestro sitio!</h2>
      <p>Tu codigo de verificación es:</p>
      <h1 style="font-size: 32px; letter-spacing: 5px; color: #6f4caf; margin: 20px 0;">${verificationCode}</h1>
      <p>Este código expira en 15 minutos.</p>
      <p>Si no creaste una cuenta en nuestra app, ignora este email.</p>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email de verificación enviado a ${email}`);
  } catch (error) {
    console.error("Error al enviar el email de verificación: ", error);
  }
};