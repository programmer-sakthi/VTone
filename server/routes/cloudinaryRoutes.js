import express from "express";
import multer from "multer";
import { uploadProfilePicture } from "../controllers/cloudinaryController.js";

const router = express.Router();

// Multer setup to handle file
const storage = multer.diskStorage({});
const upload = multer({ storage });

router.post(
  "/uploadProfilePicture",
  upload.single("profilePicture"),
  uploadProfilePicture
);

router.get("/test", (req, res) => {
  res.send("Cloudinary route is working!");
});

export default router;
