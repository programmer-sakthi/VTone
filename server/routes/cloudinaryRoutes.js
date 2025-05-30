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
  deleteProfilePicture,
} from "../controllers/cloudinaryController.js";

const router = express.Router();

// Multer setup to handle file
const storage = multer.diskStorage({});
const upload = multer({ storage });

// Profile Picture Routes
router.post(
  "/uploadProfilePicture",
  upload.single("profilePicture"),
  uploadProfilePicture
);

router.post("/deleteProfilePicture", async (req, res) => {
  console.log('Received delete profile picture request:', req.body);
  try {
    await deleteProfilePicture(req, res);
  } catch (error) {
    console.error('Error in delete profile picture route:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete profile picture',
      error: error.message 
    });
  }
});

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
