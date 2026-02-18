import { Router } from "express";
import { uploadFile } from "./multimedia.controller";
import multer from "multer";

// Multer is used as a middleware to handle multipart/form-data
// by adding a file(s) object to the request
// Since Express does not inherently parse multipart/form-data
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // Limit to 10MB
});

const router = Router();

router.post("/", upload.single("file"), uploadFile);

export default router;
