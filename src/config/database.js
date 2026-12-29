import mongoose from "mongoose";
import { env } from "./env.js";

export const dbConnect = async () => {
  try {
    await mongoose.connect(env.mongoUri);
    console.log("✅ Base de datos conectada");
  } catch (error) {
    console.error("Error de conexión a MongoDB:", error.message);
    throw error;
  }
};
