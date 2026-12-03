import multer from "multer";
import { IMAGE_UPLOAD } from "../config/storage.js";
import { AppError } from "../helpers/AppError.js";

// Recebe as fotos em memória; o processamento (sharp) e a gravação
// (storageService) ficam no propertyImageService.
export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGE_UPLOAD.maxFileSize, files: IMAGE_UPLOAD.maxFiles },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_UPLOAD.allowedMimeTypes.includes(file.mimetype)) {
      return cb(AppError.badRequest("Formato não suportado. Envie JPG, PNG ou WebP."));
    }
    cb(null, true);
  },
}).array("images", IMAGE_UPLOAD.maxFiles);
