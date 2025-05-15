import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import fs from "fs";
import multer from "multer";

dotenv.config();

// Set up multer for file handling
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Make sure uploads directory exists
const ensureUploadsDir = () => {
  const dir = "./uploads";
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Middleware for profile picture (not used directly in routes, but available if needed)
export const uploadProfilePictureMiddleware = upload.single("profilePicture");

// Controller: Upload Profile Picture
export const uploadProfilePicture = async (req, res) => {
  try {
    ensureUploadsDir();

    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const userId = req.body.userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    // Upload to Cloudinary with folder and filename as userId
    const result = await cloudinary.uploader.upload(file.path, {
      public_id: `vtone/profilePictures/${userId}`,
      folder: "vtone/profilePictures",
      overwrite: true,
    });

    // Delete local temp file
    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Profile picture uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      message: "Upload failed",
      error: error.message,
    });
  }
};

// Controller: Upload Workout Plan Picture
export const uploadWorkoutPlanPicture = async (req, res) => {
  try {
    ensureUploadsDir();

    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const { trainerId, workoutPlanName } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!trainerId || !workoutPlanName) {
      return res.status(400).json({ message: "trainerId and workoutPlanName are required" });
    }

    // Use a unique public_id for each workout plan (overwrites if exists)
    const publicId = `vtone/workoutPlans/${trainerId}_${workoutPlanName}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/workoutPlans",
      overwrite: true,
    });

    // Delete local temp file
    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Workout plan picture uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      message: "Upload failed",
      error: error.message,
    });
  }
};

export const deleteWorkoutPlanPicture = async (req, res) => {
  try {
    const { publicId } = req.body;

    if (!publicId) {
      return res.status(400).json({ message: "publicId is required" });
    }

    // Delete the image from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === "not found") {
      return res.status(404).json({ message: "Image not found in Cloudinary" });
    }

    res.status(200).json({
      message: "Workout plan picture deleted successfully",
      result,
    });
  } catch (error) {
    console.error("Delete error:", error);

    res.status(500).json({
      message: "Delete failed",
      error: error.message,
    });
  }
};
