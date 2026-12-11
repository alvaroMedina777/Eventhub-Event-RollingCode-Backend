import { validationResult, check } from "express-validator";
//preguntar si hay errores y mostrar un mapeo de todos los errores encontrados
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      errors: errors.mapped(),
    });
  }
  next();
};

// validaciones para crear un evento
export const createEventValidators = [
  check("title").trim().notEmpty().withMessage("El título es obligatorio"),
  check("description").optional().isString().trim(),
  check("date")
    .notEmpty()
    .withMessage("La fecha es obligatoria")
    .isISO8601()
    .withMessage("La fecha debe tener un formato válido")
    .custom((value) => new Date(value) > new Date())
    .withMessage("La fecha del evento debe ser futura"),
  check("location")
    .trim()
    .notEmpty()
    .withMessage("La ubicación es obligatoria"),
  check("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("El precio no puede ser negativo"),
  check("capacity")
    .isInt({ min: 1 })
    .withMessage("La capacidad debe ser mayor a 0"),
  // las entradas no pueden pasar la capacidad del evento
  check("availableTickets")
    .isInt({ min: 0 })
    .withMessage("Las entradas disponibles no pueden ser negativas")
    .custom((value, { req }) => Number(value) <= Number(req.body.capacity))
    .withMessage("Las entradas disponibles no pueden superar la capacidad"),
  check("category").optional().isString().trim(),
  check("image")
    .optional()
    .isURL()
    .withMessage("La imagen debe ser una URL válida"),
];
