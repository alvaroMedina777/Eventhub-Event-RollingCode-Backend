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
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                ok: false,
                message: "Usuario no encontrado",
            });
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(403).json({
                ok: false,
                message: "Credenciales incorrectas",
            });
        }

        if(!user.emailVerifed) {
            return res.status(403).json({
                ok: false,
                message: "Por favor verifica tu email",
            });
        }

        //TODO: despues agregar cookies

        return res.status(200).json({
            ok: true,
            message: "Login exitoso",
        });

    } catch (error) {
        return res.status(500).json({
            ok: false,
            msg: 'Error al iniciar sesion',
            error: error.message,
        });
    }
}


//verificar el email

//cerrar sesion