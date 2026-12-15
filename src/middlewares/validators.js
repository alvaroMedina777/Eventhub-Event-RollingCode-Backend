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

// validaciones para actualizar: todos los campos son opcionales
export const updateEventValidators = [
  check("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El título no puede estar vacío"),
  check("description").optional().isString().trim(),
  check("date")
    .optional()
    .isISO8601()
    .withMessage("La fecha debe tener un formato válido"),
  check("location")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La ubicación no puede estar vacía"),
  check("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("El precio no puede ser negativo"),
  check("capacity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("La capacidad debe ser mayor a 0"),
  check("availableTickets")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Las entradas disponibles no pueden ser negativas")
    .custom((value, { req }) => {
      if (req.body.capacity === undefined) return true;
      return Number(value) <= Number(req.body.capacity);
    })
    .withMessage("Las entradas disponibles no pueden superar la capacidad"),
  check("category").optional().isString().trim(),
  check("image")
    .optional()
    .isURL()
    .withMessage("La imagen debe ser una URL válida"),
  check("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive debe ser booleano"),
];

// validar registro
export const registerValidation = () => [
  check("username")
    .notEmpty()
    .withMessage("El nombre de usuario no puede estar vacío")
    .custom(async (value) => {
      const user = await User.findOne({ username: value });
      if (user) {
        throw new Error("El usuario ya existe");
      }
    }),
  //validación email
  check("email")
    .isEmail()
    .withMessage("Ingresá un email válido")
    .normalizeEmail({ gmail_remove_dots: false })
    .custom(async (value) => {
      const user = await User.findOne({ email: value });
      if (user) {
        throw new Error("El email ya existe");
      }
    }),
];

//validar login
export const loginValidation = () => [
  check("email")
    .trim()
    .isEmail()
    .withMessage("Ingresá un email válido")
    .normalizeEmail({ gmail_remove_dots: false }),
];

//validar contraseña
export const validationPassword = () => [
  check("password")
    .notEmpty()
    .withMessage("La contraseña es requerida")
    .isLength({ min: 8, max: 30 })
    .withMessage("La contraseña debe tener como mínimo 6 caracteres")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/)
    .withMessage(
      "La contraseña debe tener al menos 8 caracteres, una letra y un número",
    ),
];

//validar código email
export const verifyEmailValidation = () => [
  check("code")
    .notEmpty()
    .withMessage("El código de verificación es necesario")
    .trim()
    .isNumeric()
    .withMessage("El código debe ser un número")
    .isLength({ min: 6, max: 6 })
    .withMessage("El código debe tener 6 dígitos"),
  check("email")
    .notEmpty()
    .withMessage("El correo es requerido")
    .trim()
    .isEmail()
    .withMessage("Ingresá un email válido")
    .normalizeEmail({ gmail_remove_dots: false })
    .custom(async (value) => {
      const user = await User.findOne({ email: value });
      if (user.emailVerified) {
        throw new Error("El email ya está verificado");
      }
    }),
  handleValidationErrors,
];
