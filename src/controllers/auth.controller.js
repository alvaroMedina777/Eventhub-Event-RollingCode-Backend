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
