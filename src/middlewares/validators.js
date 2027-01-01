
import { validationResult, check, body, param, query } from "express-validator";
import User from "../models/User.js";
import { ROLES } from "../config/roles.js";
import { AppError } from "../utils/AppError.js";

export const getEventsValidators = [
  query("page")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("La página debe ser un entero mayor a 0"),
  query("limit")
    .optional({ values: "falsy" })
    .isInt({ min: 1, max: 50 })
    .withMessage("El límite debe ser un entero entre 1 y 50"),
  query("search")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("La búsqueda debe ser un texto")
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage("La búsqueda no puede superar los 100 caracteres"),
  query("category")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("La categoría debe ser un texto")
    .bail()
    .trim()
    .isLength({ max: 60 })
    .withMessage("La categoría no puede superar los 60 caracteres"),
  query("minPrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("El precio mínimo debe ser un número mayor o igual a 0"),
  query("maxPrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("El precio máximo debe ser un número mayor o igual a 0")
    .bail()
    .custom((value, { req }) => {
      if (!req.query.minPrice) return true;
      return Number(value) >= Number(req.query.minPrice);
    })
    .withMessage("El precio máximo no puede ser menor que el mínimo"),
  query("dateFrom")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("La fecha inicial debe tener un formato válido"),
  query("dateTo")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("La fecha final debe tener un formato válido")
    .bail()
    .custom((value, { req }) => {
      if (!req.query.dateFrom) return true;
      return (
        new Date(value).getTime() >= new Date(req.query.dateFrom).getTime()
      );
    })
    .withMessage("La fecha final no puede ser anterior a la inicial"),
  query("sort")
    .optional({ values: "falsy" })
    .isIn(["date", "price", "title", "createdAt"])
    .withMessage("El ordenamiento debe ser date, price, title o createdAt"),
  query("order")
    .optional({ values: "falsy" })
    .isIn(["asc", "desc"])
    .withMessage("El sentido del ordenamiento debe ser asc o desc"),
];

export const eventIdValidator = param("id")
  .isMongoId()
  .withMessage("ID de evento inválido");

export const organizerIdValidator = param("id")
  .isMongoId()
  .withMessage("ID de organizador inválido");

export const userIdValidator = param("id")
  .isMongoId()
  .withMessage("ID de usuario inválido");

export const purchaseIdValidator = param("id")
  .isMongoId()
  .withMessage("ID de compra inválido");

export const conciergeValidators = [
  body("message")
    .isString()
    .withMessage("El mensaje debe ser un texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El mensaje es obligatorio")
    .bail()
    .isLength({ max: 500 })
    .withMessage("El mensaje no puede superar los 500 caracteres"),
];

export const updateProfileValidators = [
  body("username")
    .isString()
    .withMessage("El nombre de usuario debe ser un texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El nombre de usuario es obligatorio")
    .bail()
    .isLength({ max: 30 })
    .withMessage("El nombre de usuario no puede superar los 30 caracteres"),
];

export const changeRoleValidators = [
  body("role")
    .isIn(Object.values(ROLES))
    .withMessage(
      `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(", ")}`,
    ),
];

//preguntar si hay errores y mostrar un mapeo de todos los errores encontrados
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      message: "Los datos enviados son inválidos",
      errors: errors.formatWith(({ value, ...error }) => error).mapped(),
    });
  }
  next();
};

const isValidImage = (value) => {
  if (typeof value !== "string") return false;

  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const imageValidators = () =>
  check("image")
    .optional()
    .isString()
    .withMessage("La imagen debe ser un texto")
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage("La imagen no puede superar los 500 caracteres")
    .bail()
    .custom(isValidImage)
    .withMessage("La imagen debe ser una URL válida o una ruta relativa");

// validaciones para crear un evento
export const createEventValidators = [
  check("title")
    .trim()
    .notEmpty()
    .withMessage("El título es obligatorio")
    .bail()
    .isLength({ max: 120 })
    .withMessage("El título no puede superar los 120 caracteres"),
  check("description")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("La descripción no puede superar los 2000 caracteres"),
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
    .withMessage("La ubicación es obligatoria")
    .bail()
    .isLength({ max: 150 })
    .withMessage("La ubicación no puede superar los 150 caracteres"),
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
  check("category")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage("La categoría no puede superar los 60 caracteres"),
  imageValidators(),
];

// validaciones para actualizar: todos los campos son opcionales
export const updateEventValidators = [
  check("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El título no puede estar vacío")
    .bail()
    .isLength({ max: 120 })
    .withMessage("El título no puede superar los 120 caracteres"),
  check("description")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("La descripción no puede superar los 2000 caracteres"),
  check("date")
    .optional()
    .isISO8601()
    .withMessage("La fecha debe tener un formato válido"),
  check("location")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La ubicación no puede estar vacía")
    .bail()
    .isLength({ max: 150 })
    .withMessage("La ubicación no puede superar los 150 caracteres"),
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
  check("category")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage("La categoría no puede superar los 60 caracteres"),
  imageValidators(),
  check("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive debe ser booleano"),
];

// validar registro
export const registerValidation = () => [
  body("username")
    .isString()
    .withMessage("El nombre de usuario debe ser un texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El nombre de usuario no puede estar vacío")
    .bail()
    .isLength({ max: 30 })
    .withMessage("El nombre de usuario no puede superar los 30 caracteres")
    .bail()
    .custom(async (value) => {
      const user = await User.findOne({ username: value });
      if (user) {
        throw new Error("El usuario ya existe");
      }
    }),
  //validación email
  body("email")
    .isString()
    .withMessage("El correo debe ser un texto")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Ingresá un email válido")
    .bail()
    .customSanitizer((value) => value.toLowerCase())
    .custom(async (value) => {
      const user = await User.findOne({ email: value });
      if (user) {
        throw new Error("El email ya existe");
      }
    }),
];

//validar login
export const loginValidation = () => [
  body("email")
    .isString()
    .withMessage("El correo debe ser un texto")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Ingresá un email válido")
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  body("password")
    .isString()
    .withMessage("La contraseña debe ser un texto")
    .bail()
    .notEmpty()
    .withMessage("La contraseña es requerida"),
];

//validar contraseña
export const validationPassword = () => [
  body("password")
    .isString()
    .withMessage("La contraseña debe ser un texto")
    .bail()
    .notEmpty()
    .withMessage("La contraseña es requerida")
    .bail()
    .isLength({ min: 8, max: 30 })
    .withMessage("La contraseña debe tener entre 8 y 30 caracteres")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("La contraseña no puede superar los 72 bytes")
    .bail()
    .matches(/^(?=.*[A-Za-z])(?=.*\d).*$/)
    .withMessage(
      "La contraseña debe tener al menos 8 caracteres, una letra y un número",
    ),
];

//validar código email
export const verifyEmailValidation = () => [
  body("code")
    .isString()
    .withMessage("El código debe ser un texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El código de verificación es necesario")
    .bail()
    .matches(/^\d{6}$/)
    .withMessage("El código debe tener 6 dígitos"),

  body("email")
    .isString()
    .withMessage("El correo debe ser un texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El correo es requerido")
    .bail()
    .isEmail()
    .withMessage("Ingresá un email válido")
    .bail()
    .customSanitizer((value) => value.toLowerCase())
    .custom(async (value) => {
      const user = await User.findOne({ email: value });
      if (user?.emailVerified) {
        throw new Error("El email ya está verificado");
      }
    }),
  handleValidationErrors,
];

// validaciones para crear una compra
export const createPurchaseValidators = [
  check("eventId")
    .notEmpty()
    .withMessage("El evento es obligatorio")
    .isMongoId()
    .withMessage("ID de evento inválido"),
  check("quantity")
    .notEmpty()
    .withMessage("La cantidad es obligatoria")
    .isInt({ min: 1 })
    .withMessage("La cantidad debe ser un número entero mayor a 0")
    .toInt(),
];

//validar tipo de archivo de imagen para subir a cloudinary
export const validateImageFile = (req, res, next) => {
  const imageFile = req.files?.image;

  if (!imageFile) {
    return next(new AppError("No se ha enviado ningún archivo", 400));
  }

  // Si llegan varios archivos con el mismo nombre de campo, express-fileupload devuelve un array.
  if (Array.isArray(imageFile)) {
    return next(new AppError("Solo se permite subir una imagen", 400));
  }

  const allowedMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

  if (!allowedMimeTypes.includes(imageFile.mimetype)) {
    return next(
      new AppError(
        "Tipo de archivo no permitido. Solo se permiten imagenes JPEG, PNG, GIF y WEBP",
        400,
      ),
    );
  }

  if (!imageFile.data || imageFile.data.length === 0) {
    return next(new AppError("El archivo está vacío o no se pudo leer", 400));
  }

  next();
};
