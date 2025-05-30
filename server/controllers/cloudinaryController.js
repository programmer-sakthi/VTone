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
      public_id: `${userId}`,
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
    console.log("BODY:", req.body);
    console.log("file:", req.file);
    const { workoutPlanId } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!workoutPlanId) {
      return res.status(400).json({ message: "workoutPlanId is required" });
    }

    const fileFormat = file.originalname.split(".").pop() || "jpeg";
    const publicId = `${workoutPlanId}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/workoutPlans",
      overwrite: true,
      resource_type: "image",
    });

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

// Controller: Upload Workout Video
export const uploadWorkoutVideo = async (req, res) => {
  try {
    ensureUploadsDir();

    const { workoutId } = req.body;
    const file = req.file;

    console.log("Received workoutId:", workoutId);
    console.log("Received video file:", file);

    if (!file) {
      return res.status(400).json({ message: "No video file uploaded" });
    }
    if (!workoutId) {
      return res.status(400).json({ message: "workoutId is required" });
    }

    const fileFormat = file.originalname.split(".").pop() || "mp4";
    const publicId = `${workoutId}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/workoutVideos",
      resource_type: "video",
      overwrite: true,
    });

    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Workout video uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload workout video error:", error);

    res.status(500).json({
      message: "Workout video upload failed",
      error: error.message,
    });
  }
};


// Delete Workout Plan Picture
export const deleteWorkoutPlanPicture = async (req, res) => {
  try {
    const { workoutPlanId } = req.body;
    if (!workoutPlanId) {
      return res.status(400).json({ message: "workoutPlanId is required" });
    }

    const result = await cloudinary.uploader.destroy(
      `vtone/workoutPlans/${workoutPlanId}`,
      { resource_type: "image" }
    );

    if (result.result === "ok" || result.result === "not found") {
      return res.status(200).json({
        message: "Workout plan picture deletion processed",
        result: result.result,
      });
    } else {
      return res
        .status(500)
        .json({ message: "Failed to delete image", result });
    }
  } catch (error) {
    console.error("Delete Workout Plan Error:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message,
    });
  }
};

export const uploadDietPlanThumbnail = async (req, res) => {
  try {
    ensureUploadsDir();

    const { dietPlanId } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const fileFormat = file.originalname.split(".").pop() || "jpeg";
    const publicId = `${dietPlanId}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/DietPlan/thumbnails",
      overwrite: true,
      resource_type: "image",
    });

    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Diet plan thumbnail uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload thumbnail error:", error);

    res.status(500).json({
      message: "Thumbnail upload failed",
      error: error.message,
    });
  }
};

// Controller: Upload Diet Plan File (PDF or image)
export const uploadDietPlanFile = async (req, res) => {
  try {
    ensureUploadsDir();

    const { dietPlanId } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const fileFormat = file.originalname.split(".").pop() || "pdf";
    const publicId = `${dietPlanId}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/DietPlan/documents",
      overwrite: true,
      resource_type: "auto",
    });

    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Diet plan file uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload file error:", error);

    res.status(500).json({
      message: "File upload failed",
      error: error.message,
    });
  }
};

export const uploadExercisePicture = async (req, res) => {
  try {
    ensureUploadsDir();

    const { workoutName } = req.body;
    const file = req.file;

    console.log("Received workoutName:", workoutName);
    console.log("Received file:", file);

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!workoutName) {
      return res.status(400).json({ message: "workoutName is required" });
    }

    const fileFormat = file.originalname.split(".").pop() || "jpeg";
    const publicId = `${workoutName}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/exercises",
      overwrite: true,
      resource_type: "image",
    });

    fs.unlinkSync(file.path);

    res.status(200).json({
      message: "Exercise picture uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    console.error("Upload exercise picture error:", error);

    res.status(500).json({
      message: "Exercise picture upload failed",
      error: error.message,
    });
  }
};

// Delete Diet Plan Thumbnail
export const deleteDietPlanThumbnail = async (req, res) => {
  try {
    const { dietPlanId } = req.body;
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const result = await cloudinary.uploader.destroy(
      `vtone/DietPlan/thumbnails/${dietPlanId}`,
      { resource_type: "image" }
    );

    if (result.result === "ok" || result.result === "not found") {
      return res.status(200).json({
        message: "Diet plan thumbnail deletion processed",
        result: result.result,
      });
    } else {
      return res
        .status(500)
        .json({ message: "Failed to delete thumbnail", result });
    }
  } catch (error) {
    console.error("Delete Diet Plan Thumbnail Error:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message,
    });
  }
};

// Delete Diet Plan File
export const deleteDietPlanFile = async (req, res) => {
  try {
    const { dietPlanId } = req.body;
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const result = await cloudinary.uploader.destroy(
      `vtone/DietPlan/documents/${dietPlanId}`,
      { resource_type: "raw" }
    );

    if (result.result === "ok" || result.result === "not found") {
      return res.status(200).json({
        message: "Diet plan file deletion processed",
        result: result.result,
      });
    } else {
      return res.status(500).json({ message: "Failed to delete file", result });
    }
  } catch (error) {
    console.error("Delete Diet Plan File Error:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message,
    });
  }
};

// Delete Exercise Picture
export const deleteExercisePicture = async (req, res) => {
  try {
    const { workoutName } = req.body;
    if (!workoutName) {
      return res.status(400).json({ message: "workoutName is required" });
    }

    const result = await cloudinary.uploader.destroy(
      `vtone/exercises/${workoutName}`,
      { resource_type: "raw" }
    );

    if (result.result === "ok" || result.result === "not found") {
      return res.status(200).json({
        success: true,
        message: "Exercise picture deletion processed",
        result: result.result,
      });
    } else {
      return res
        .status(500)
        .json({ message: "Failed to delete image", result });
    }
  } catch (error) {
    console.error("Delete Exercise Picture Error:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message,
    });
  }
};

// Delete Profile Picture
export const deleteProfilePicture = async (req, res) => {
  try {
    console.log('Delete profile picture request body:', req.body);
    const { userId } = req.body;
    
    if (!userId) {
      console.error('No userId provided');
      return res.status(400).json({ 
        success: false, 
        message: "userId is required",
        result: 'error'
      });
    }

    console.log('Attempting to delete profile picture for userId:', userId);
    const result = await cloudinary.uploader.destroy(
      `vtone/profilePictures/${userId}`,
      { resource_type: "image" }
    );
    console.log('Cloudinary delete result:', result);

    if (result.result === "ok" || result.result === "not found") {
      return res.status(200).json({
        success: true,
        message: "Profile picture deletion processed",
        result: result.result,
      });
    } else {
      console.error('Failed to delete image:', result);
      return res.status(500).json({ 
        success: false, 
        message: "Failed to delete profile picture", 
        result: result 
      });
    }
  } catch (error) {
    console.error("Delete Profile Picture Error:", error);
    res.status(500).json({
      success: false,
      message: "Cloudinary delete failed",
      error: error.message,
      result: 'error'
    });
  }
};
