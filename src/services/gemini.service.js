import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

export const generateConciergeReply = async ({ systemInstruction, message }) => {
  if (!env.geminiApiKey) {
    throw new AppError(
      "El concierge cultural no está disponible en este momento. Probá de nuevo más tarde.",
      503,
    );
  }

  let response;

  try {
    response = await fetch(GEMINI_API_URL, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: message }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      }),
    });
  } catch {
    throw new AppError(
      "No pudimos conectar con el asistente. Intentá de nuevo en unos minutos.",
      503,
    );
  }

  if (response.status === 429) {
    throw new AppError(
      "El asistente recibió demasiadas consultas. Probá de nuevo en unos minutos.",
      429,
    );
  }

  if (!response.ok) {
    throw new AppError(
      "El asistente no está disponible en este momento. Intentá de nuevo más tarde.",
      502,
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new AppError(
      "El asistente no está disponible en este momento. Intentá de nuevo más tarde.",
      502,
    );
  }

  const parts = data?.candidates?.[0]?.content?.parts;

  if (!Array.isArray(parts)) return "";

  return parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("");
};
