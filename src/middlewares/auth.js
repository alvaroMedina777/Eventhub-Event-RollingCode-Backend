import User from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";

const SAFE_USER_FIELDS = "-password -verificationCode -verificationCodeExpires -__v";

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        ok: false,
        message: "La autenticación es requerida. Por favor envia un token",
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return res.status(401).json({
        ok: false,
        message: "Token inválido o expirado",
      });
    }

    const user = await User.findById(decoded.userId).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Usuario no encontrado",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
