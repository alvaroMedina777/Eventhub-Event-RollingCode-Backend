import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dbConnect } from "./src/config/database.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import eventRoutes from "./src/routes/event.routes.js";
import purchaseRoutes from "./src/routes/purchase.routes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/purchases", purchaseRoutes);

const PORT = process.env.PORT || 5500;

await dbConnect().catch((error) => {
  console.error(
    "No fue posible iniciar el servidor sin MongoDB",
    error.message,
  );
  process.exit(1);
});

app.listen(PORT, () => console.log(`✅ Server online en puerto ${PORT}`));
