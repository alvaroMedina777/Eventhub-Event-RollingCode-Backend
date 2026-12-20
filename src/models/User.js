import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "../config/roles.js";

const UserSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(ROLES), // -> usa los values de cliente, superAdmin y organizador.
      default: ROLES.CLIENTE,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    verificationCode: {
      type: String,
    },
    verificationCodeExpires: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

//Hasheo de contraseña
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  this.password = bcrypt.hashSync(this.password, salt);
});

//generar código de verificación
UserSchema.methods.generateVerificationCode = function () {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.emailVerified = false;
  this.verificationCode = code;
  this.verificationCodeExpires = Date.now() + 15 * 60 * 1000; //son 15 minutos
  return code;
};

//metodo para comparar la contraseña ingresada
UserSchema.methods.comparePassword = async function (password) {
  return bcrypt.compareSync(password, this.password);
};

export default model("User", UserSchema);
