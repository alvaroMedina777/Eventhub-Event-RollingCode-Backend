import cloudinary from "../config/cloudinary.js";
import { AppError } from "../utils/AppError.js";

//funcion para actualizar la imagen de un evento en Cloudinary
export const updateEventImage = async (req, res) => {

  const event = req.event;

  if (!event) {
    throw new AppError("Evento no encontrado", 404);
  }

  const imageFile = req.files?.image;

  if (!imageFile) {
    throw new AppError("No se ha enviado ningún archivo", 400);
  }

  //generar el archivo en base64 para subirlo a cloudinary
  const dataUri = `data:${imageFile.mimetype};base64,${imageFile.data.toString("base64")}`;

  const options = {
    folder: "eventhub/events",
    public_id: `event-${event._id}`,
    overwrite: true,
    invalidate: true,
  };

  let result;

  try {
    //subir la imagen a cloudinary
    result = await cloudinary.uploader.upload(dataUri, options);
  } catch (error) {
    console.error("Error al subir la imagen a Cloudinary:", error?.message || error);
    throw new AppError("No se pudo subir la imagen a Cloudinary", 502);
  }

  //actualizar la imagen del evento en la base de datos
  event.image = result.secure_url;
  await event.save();

  return res.status(200).json({
    ok: true,
    message: "Imagen actualizada correctamente",
    event,
  });
};
