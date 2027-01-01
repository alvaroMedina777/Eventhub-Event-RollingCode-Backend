import { rateLimit } from "express-rate-limit";

const createLimiter = ({
  windowMs,
  limit,
  message,
  skipSuccessfulRequests = false,
}) =>
  rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res) => {
      return res.status(429).json({
        ok: false,
        message,
      });
    },
  });

export const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: "Demasiadas solicitudes. Intentá nuevamente más tarde.",
});

export const writeLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  message: "Demasiadas solicitudes de escritura. Intentá nuevamente más tarde.",
});

export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: "Demasiados intentos de inicio de sesión. Intentá nuevamente más tarde.",
});

export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: "Demasiados registros desde esta IP. Intentá nuevamente más tarde.",
});

export const verifyEmailLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: "Demasiados intentos de verificación. Intentá nuevamente más tarde.",
});

export const conciergeLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message:
    "Hiciste muchas consultas al concierge. Probá de nuevo en unos minutos.",
});
