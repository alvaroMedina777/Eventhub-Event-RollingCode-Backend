import { env } from "../config/env.js";

export const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalized = origin.replace(/\/+$/, "");
  if (env.corsOrigins.includes(normalized)) return true;

  return (
    !env.isProduction &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized)
  );
};
