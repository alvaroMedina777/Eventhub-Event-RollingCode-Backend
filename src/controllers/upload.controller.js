
import cloudinary from '../config/cloudinary.js';
import Event from '../models/Event.js';

//funcion para actualizar la imagen de un evento en Cloudinary
export const updateEventImage = async (req, res) => {
    try{
        //obtener el id del evento desde los parametros de la ruta
        const {id} = req.params;
        //buscar el evento en la base de datos por su id
        let event = await Event.findById(id);

        //validadr si el evento existe
        if(!event){
            return res.status(404).json({ ok: false, message: `Evento con id: ${id} no encontrado` });
        }
       
        //guardo la requesta del archivo en una variable
        let imageFile = req.files.image;
        
        //generar el archivo en base64 para subirlo a cloudinary
        const dataUri = `data:${imageFile.mimetype};base64,${imageFile.data.toString('base64')}`;

        //subir la imagen a cloudinary
        const options = {
            use_filename: true,
            unique_filename: false,
            overwrite: true,
        }
        const result = await cloudinary.uploader.upload(dataUri, options);
        console.log(result);
        //actualizar la imagen del evento en la base de datos
        event.image = result.secure_url;
        await event.save();

        return res.status(200).json({
            ok: true,
            message: 'Imagen actualizada correctamente',
            event
        });

    }catch(error){
        return res.status(500).json({ 
            ok: false, 
            message: 'Error al actualizar la imagen del evento', 
            error: error.message });
    }
}




