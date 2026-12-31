const isProduction = process.env.NODE_ENV === "production";

for (const key of [
  "MONGO_URI",
  "JWT_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
]) {
  if (!process.env[key]) {
    throw new Error(`Falta la variable de entorno obligatoria: ${key}`);
  }
}

const jwtSecret = process.env.JWT_SECRET;

if (
  isProduction &&
  (jwtSecret.length < 16 || /^(change-me|secret|cambia)/i.test(jwtSecret))
) {
  throw new Error("JWT_SECRET es demasiado débil para producción");
}

const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isExternalHttpsOrigin = (origin) => {
  try {
    const { protocol, hostname } = new URL(origin);
    return (
      protocol === "https:" &&
      hostname !== "localhost" &&
      hostname !== "127.0.0.1"
    );
  } catch {
    return false;
  }
};

const usesCrossSiteCookies =
  isProduction || corsOrigins.some(isExternalHttpsOrigin);

const cookieSameSite = (
  process.env.COOKIE_SAMESITE || (usesCrossSiteCookies ? "none" : "lax")
).toLowerCase();

const normalizeUrl = (value, name) => {
  const normalized = value?.trim().replace(/\/+$/, "");

  if (!normalized) return "";

  try {
    const url = new URL(normalized);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }
    return normalized;
  } catch {
    throw new Error(`La URL de ${name} no es válida`);
  }
};

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 5300,
  mongoUri: process.env.MONGO_URI,
  jwtSecret,
  jwtExpires: process.env.JWT_EXPIRES || "7d",
  corsOrigins,
  cookieSameSite,
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === "true"
    : usesCrossSiteCookies,
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  mpAccessToken: process.env.MP_ACCESS_TOKEN?.trim() || "",
  frontUrl: normalizeUrl(
    process.env.FRONT_URL || (isProduction ? "" : "http://localhost:5173"),
    "FRONT_URL",
  ),
  apiUrl: normalizeUrl(process.env.API_URL, "API_URL"),
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
};
