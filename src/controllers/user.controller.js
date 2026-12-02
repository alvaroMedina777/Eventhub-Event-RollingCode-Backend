import User from "../models/User.js";
import { ROLES } from "../config/roles.js";

export const changeRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        ok: false,
        message: `Rol inválido. Valores permitidos: ${Object.values(ROLES).join(", ")}`,
      });
    }

    if (req.user._id.toString() === id) {
      return res.status(400).json({
        ok: false,
        message: "No podés cambiar tu propio rol",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true },
    ).select("-password -verificationCode -verificationCodeExpires");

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
      message: error.message,
    });
  }
};
