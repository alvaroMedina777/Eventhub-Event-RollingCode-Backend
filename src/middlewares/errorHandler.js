import { AppError } from "../utils/AppError.js";

export const notFound = (req, res) => {
  return res.status(404).json({
    ok: false,
    message: "Ruta no encontrada",
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      ok: false,
      message: "El cuerpo de la solicitud no es un JSON válido",
    });
  }

  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      ok: false,
      message: "El cuerpo de la solicitud es demasiado grande",
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      ok: false,
      message: err.message,
    });
  }

  if (err?.status === 403 && err.message === "Origen no permitido por CORS") {
    return res.status(403).json({
      ok: false,
      message: err.message,
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      ok: false,
      message: "ID inválido",
    });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({
      ok: false,
      message: "Los datos enviados son inválidos",
    });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const messages = {
      email: "El email ya está registrado",
      username: "El nombre de usuario ya está en uso",
    };

    return res.status(409).json({
      ok: false,
      message: messages[field] || "El valor ya está en uso",
    });
  }

  console.error("Error no controlado:", err);
  return res.status(500).json({
    ok: false,
    message: "Error interno del servidor",
  });
};
