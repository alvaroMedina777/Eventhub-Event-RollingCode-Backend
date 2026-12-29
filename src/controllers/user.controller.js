import User, { SAFE_USER_FIELDS } from "../models/User.js";
import { ROLES } from "../config/roles.js";
import { AppError } from "../utils/AppError.js";

export const getUsers = async (req, res) => {
  const users = await User.find().select(SAFE_USER_FIELDS);

  return res.status(200).json({
    ok: true,
    users,
  });
};

export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select(SAFE_USER_FIELDS);

  if (!user) {
    throw new AppError("No existe el usuario", 404);
  }

  return res.status(200).json({
    ok: true,
    message: "Usuario encontrado",
    user,
  });
};

export const updateProfile = async (req, res) => {
  const username = req.body?.username;

  if (typeof username !== "string" || !username.trim()) {
    throw new AppError("El nombre de usuario es obligatorio", 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { username: username.trim() },
    { new: true, runValidators: true },
  ).select(SAFE_USER_FIELDS);

  if (!user) {
    throw new AppError("No existe el usuario", 404);
  }

  return res.status(200).json({
    ok: true,
    message: "Perfil actualizado correctamente",
    user,
  });
};

export const changeRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!Object.values(ROLES).includes(role)) {
    throw new AppError(
      `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(", ")}`,
      400,
    );
  }

  if (req.user._id.equals(id)) {
    throw new AppError("No podés cambiar tu propio rol", 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true },
  ).select(SAFE_USER_FIELDS);

  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  return res.status(200).json({
    ok: true,
    message: "Rol actualizado",
    user,
  });
};
