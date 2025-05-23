import express from "express";
import multer from "multer";
import {
  uploadProfilePicture,
  uploadWorkoutPlanPicture,
  deleteWorkoutPlanPicture,
  uploadDietPlanThumbnail,
  uploadDietPlanFile,
  uploadExercisePicture,
  deleteDietPlanThumbnail,
  deleteDietPlanFile,
  deleteExercisePicture,
  uploadWorkoutVideo,
} from "../controllers/cloudinaryController.js";

const router = express.Router();

// Multer setup to handle file
const storage = multer.diskStorage({});
const upload = multer({ storage });

router.post(
  "/uploadProfilePicture",
  upload.single("profilePicture"),
  uploadProfilePicture
);

router.post(
  "/uploadWorkoutPlanPicture",
  upload.single("file"),
  uploadWorkoutPlanPicture
);

router.post("/uploadExerciseVideo", upload.single("file"), uploadWorkoutVideo);

router.post("/deleteWorkoutPlanPicture", deleteWorkoutPlanPicture);

// Add these routes for deleting diet plan assets
router.post("/deleteDietPlanThumbnail", deleteDietPlanThumbnail);

router.post("/deleteDietPlanFile", deleteDietPlanFile);

router.post(
  "/uploadDietPlanThumbnail",
  upload.single("file"),
  uploadDietPlanThumbnail
);

router.post("/uploadDietPlanFile", upload.single("file"), uploadDietPlanFile);

router.post(
  "/uploadExercisePicture",
  upload.single("file"),
  uploadExercisePicture
);

router.post("/deleteExercisePicture", deleteExercisePicture);

router.get("/test", (req, res) => {
  res.send("Cloudinary route is working!");
});

export default router;
