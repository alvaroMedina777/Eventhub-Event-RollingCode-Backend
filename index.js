import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { dbConnect } from "./src/config/database.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import eventRoutes from "./src/routes/event.routes.js";
import purchaseRoutes from "./src/routes/purchase.routes.js";
import { errorHandler, notFound } from "./src/middlewares/errorHandler.js";
import { apiLimiter } from "./src/middlewares/rateLimit.js";
import { verifyOrigin } from "./src/middlewares/verifyOrigin.js";
import { isAllowedOrigin } from "./src/utils/origin.js";
import uploadRoutes from "./src/routes/upload.routes.js";
import conciergeRoutes from "./src/routes/concierge.routes.js";
import { expirePendingPurchases } from "./src/services/purchase.service.js";

const app = express();

app.set("trust proxy", 1);
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) return callback(null, true);

      const error = new Error("Origen no permitido por CORS");
      error.status = 403;
      return callback(error);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(verifyOrigin);

app.get("/api/health", (req, res) => {
  return res.status(200).json({ ok: true, message: "API activa" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/concierge", conciergeRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await dbConnect();
} catch (error) {
  console.error(
    "No fue posible iniciar el servidor sin MongoDB",
    error.message,
  );
  process.exit(1);
}

const cleanupExpiredPurchases = async () => {
  try {
    await expirePendingPurchases();
  } catch (error) {
    console.error("No se pudieron vencer compras pendientes", error.message);
  }
};

await cleanupExpiredPurchases();
setInterval(cleanupExpiredPurchases, 60 * 1000).unref();

app.listen(env.port, () =>
  console.log(`✅ Server online en puerto ${env.port}`),
);
