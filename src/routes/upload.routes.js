import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { handleValidationErrors, validateImageFile } from "../middlewares/validators.js";
import { check } from "express-validator";
import { updateEventImage } from "../controllers/upload.controller.js";



const router = Router();

router.put("/:id",
    [
     authenticate,
     validateImageFile,
     check("id", "no es un id de Mongo").notEmpty().isMongoId().withMessage("ID no válido"),
     handleValidationErrors,
    ],
    updateEventImage,
);

export default router;