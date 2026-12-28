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

const app = express();

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalized = origin.replace(/\/+$/, "");
  if (env.corsOrigins.includes(normalized)) return true;

  return (
    !env.isProduction &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized)
  );
};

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

app.get("/api/health", (req, res) => {
  return res.status(200).json({ ok: true, message: "API activa" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/purchases", purchaseRoutes);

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

app.listen(env.port, () =>
  console.log(`✅ Server online en puerto ${env.port}`),
);
