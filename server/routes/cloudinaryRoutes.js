import express from "express";
import multer from "multer";
import {
  uploadProfilePicture,
  uploadWorkoutPlanPicture,
  deleteWorkoutPlanPicture, 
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

// New route for workout plan picture
router.post(
  "/uploadWorkoutPlanPicture",
  upload.single("workoutPlanPicture"),
  uploadWorkoutPlanPicture
);

// Route for deleting workout plan picture
router.post(
  "/deleteWorkoutPlanPicture",
  deleteWorkoutPlanPicture
);

router.get("/test", (req, res) => {
  res.send("Cloudinary route is working!");
});

export default router;
