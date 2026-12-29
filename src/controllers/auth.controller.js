import {
  registerUser as registerUserService,
  loginUser,
  verifyEmailUser,
} from "../services/auth.service.js";
import { setAuthCookie, clearAuthCookie } from "../utils/cookies.js";

export const registerUser = async (req, res) => {
  const result = await registerUserService(req.body);
  return res.status(201).json({ ok: true, ...result });
};

export const login = async (req, res) => {
  const { token } = await loginUser(req.body);
  setAuthCookie(res, token);

  return res.status(200).json({
    ok: true,
    message: "Login exitoso",
  });
};

export const verifyEmail = async (req, res) => {
  const result = await verifyEmailUser(req.body);
  return res.status(200).json({ ok: true, ...result });
};

export const getMe = (req, res) => {
  return res.status(200).json({
    ok: true,
    user: req.user,
  });
};

export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    ok: true,
    message: "Sesion cerrada exitosamente",
  });
};
