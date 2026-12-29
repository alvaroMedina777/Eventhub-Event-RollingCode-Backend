import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSameSite === "none" ? true : env.cookieSecure,
  sameSite: env.cookieSameSite,
  path: "/",
});

export const setAuthCookie = (res, token) => {
  const payload = jwt.decode(token);
  const maxAge = payload?.exp
    ? Math.max(0, payload.exp * 1000 - Date.now())
    : 7 * 24 * 60 * 60 * 1000;

  res.cookie("token", token, { ...baseCookieOptions(), maxAge });
};

export const clearAuthCookie = (res) => {
  res.clearCookie("token", baseCookieOptions());
};
