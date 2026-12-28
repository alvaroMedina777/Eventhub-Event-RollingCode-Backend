import User from "../models/User.js";
import { sendVerificationEmail } from "./mail.service.js";
import { generateToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

const INVALID_CREDENTIALS_MESSAGE = "Email o contraseña incorrectos";

export const registerUser = async ({ username, email, password }) => {
  const user = new User({ username, email, password });
  const verificationCode = user.generateVerificationCode();

  try {
    await user.save();
  } catch (error) {
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      const message =
        field === "email"
          ? "El email ya está registrado"
          : "El nombre de usuario ya está en uso";
      throw new AppError(message, 409);
    }
    throw error;
  }

  try {
    await sendVerificationEmail(email, username, verificationCode);
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    console.error(
      "No se pudo enviar el email de verificación:",
      error.code || error.name,
    );
    throw new AppError(
      "No se pudo enviar el correo de verificación. Intentá de nuevo.",
      503,
    );
  }

  return {
    message: "Usuario registrado exitosamente. Por favor verifica tu email.",
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  if (!user.emailVerified) {
    throw new AppError("Por favor verifica tu email", 403);
  }

  return {
    token: generateToken(user._id),
  };
};

export const verifyEmailUser = async ({ email, code }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  if (user.emailVerified) {
    throw new AppError("El email ya está verificado", 400);
  }

  if (!user.verificationCode || user.verificationCode !== code) {
    throw new AppError("Código de verificación incorrecto", 400);
  }

  if (
    !user.verificationCodeExpires ||
    Date.now() > new Date(user.verificationCodeExpires).getTime()
  ) {
    throw new AppError("El código de verificación ha expirado", 400);
  }

  user.emailVerified = true;
  user.verificationCode = undefined;
  user.verificationCodeExpires = undefined;
  await user.save();

  return { message: "Email verificado exitosamente" };
};
