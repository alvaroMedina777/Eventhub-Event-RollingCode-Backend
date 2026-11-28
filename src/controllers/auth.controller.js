import User from "../models/User.js";
import { sendVerificationEmail } from "../config/nodemailer.js";
import { generateToken } from "../utils/jwt.js";

export const getUsers = async (req, res) => {
    const users = await User.find();

    res.json({
        ok: true,
        users,
    });
};

//registro
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const user = new User({username, email, password});

        const verificationCode = user.generateVerificationCode();

        await user.save();
        await sendVerificationEmail(email, username, verificationCode);

        return res.status(201).json({
            ok: true,
            message: "Usuario registrado exitosamente. Por favor verifica tu email.",
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            message: error.message,
        });
    }
}

//login

//verificar el email

//cerrar sesion