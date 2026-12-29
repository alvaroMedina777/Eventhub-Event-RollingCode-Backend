import { isAllowedOrigin } from "../utils/origin.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const getOriginFromReferer = (referer) => {
  if (!referer) return null;

  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
};

export const verifyOrigin = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const origin =
    req.headers.origin || getOriginFromReferer(req.headers.referer);

  if (!origin || isAllowedOrigin(origin)) {
    return next();
  }

  return res.status(403).json({
    ok: false,
    message: "Origen no permitido",
  });
};
