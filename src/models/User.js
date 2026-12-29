import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { ROLES } from "../config/roles.js";

export const SAFE_USER_FIELDS =
  "-password -verificationCode -verificationCodeExpires -__v";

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
      enum: Object.values(ROLES),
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

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.generateVerificationCode = function () {
  const code = randomInt(100000, 1000000).toString();
  this.emailVerified = false;
  this.verificationCode = code;
  this.verificationCodeExpires = Date.now() + 15 * 60 * 1000;
  return code;
};

UserSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.verificationCode;
    delete ret.verificationCodeExpires;
    delete ret.__v;
    return ret;
  },
});

export default model("User", UserSchema);
