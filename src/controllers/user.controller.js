import User, { SAFE_USER_FIELDS } from "../models/User.js";
import { ROLES } from "../config/roles.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select(SAFE_USER_FIELDS);

    return res.status(200).json({
      ok: true,
      users,
    });
  } catch {
    return res.status(500).json({
      ok: false,
      message: "Error al obtener los usuarios",
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: "No existe el usuario",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Usuario encontrado",
      user,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de usuario invalido",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el usuario",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const username = req.body?.username;

    if (typeof username !== "string" || !username.trim()) {
      return res.status(400).json({
        ok: false,
        message: "El nombre de usuario es obligatorio",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { username },
      { new: true, runValidators: true },
    ).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: "No existe el usuario",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Perfil actualizado correctamente",
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        ok: false,
        message: "El nombre de usuario ya está en uso",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: "Los datos ingresados son invalidos",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al actualizar el perfil",
    });
  }
};

export const changeRole = async (req, res) => {
  try {
    const { id } = req.params;
    const role = req.body?.role;

    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        ok: false,
        message: `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(", ")}`,
      });
    }

    if (req.user._id.equals(id)) {
      return res.status(400).json({
        ok: false,
        message: "No podés cambiar tu propio rol",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true },
    ).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Rol actualizado",
      user,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        ok: false,
        message: "ID de usuario inválido",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al actualizar el rol del usuario",
    });
  }
};
