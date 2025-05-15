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

    const fileFormat = file.originalname.split('.').pop() || 'jpeg';
    const publicId = `vtone/workoutPlans/${workoutPlanId}`;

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

export const deleteWorkoutPlanPicture = async (req, res) => {
  try {
    const { workoutPlanId } = req.body;

    console.log("workoutplanid : "+workoutPlanId)
    if (!workoutPlanId) {
      return res.status(400).json({ message: "workoutPlanId is required" });
    }

    // Use the correct public ID format and resource_type
    const publicId = `vtone/workoutPlans/${workoutPlanId}`;
    console.log(`Attempting to delete Cloudinary image with public ID: ${publicId}`);

    let result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });

if (result.result === "not found") {
  result = await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
}

    console.log("Cloudinary delete result:", result);

    // Accept both "ok" and "not found" as success
    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(500).json({
        message: "Failed to delete image from Cloudinary",
        result
      });
    }

    res.status(200).json({
      message: "Workout plan picture deletion processed",
      result: result.result
    });
  } catch (error) {
    console.error("Error in deleteWorkoutPlanPicture:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message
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

    const fileFormat = file.originalname.split('.').pop() || 'jpeg';
    const publicId = `vtone/DietPlan/thumbnails/${dietPlanId}`;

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

    const fileFormat = file.originalname.split('.').pop() || 'pdf';
    const publicId = `vtone/DietPlan/documents/${dietPlanId}`;

    const result = await cloudinary.uploader.upload(file.path, {
      public_id: publicId,
      folder: "vtone/DietPlan/documents",
      overwrite: true,
      resource_type: fileFormat === 'pdf' ? "raw" : "image",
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

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!workoutName) {
      return res.status(400).json({ message: "workoutName is required" });
    }

    const fileFormat = file.originalname.split('.').pop() || 'jpeg';
    const publicId = `vtone/exercises/${workoutName}`;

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

// Delete Diet Plan Thumbnail (image)
export const deleteDietPlanThumbnail = async (req, res) => {
  try {
    const { dietPlanId } = req.body;
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const publicId = `vtone/DietPlan/thumbnails/${dietPlanId}`;
    console.log(`Attempting to delete DietPlan thumbnail with public ID: ${publicId}`);

    const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });

    console.log("Cloudinary delete result (thumbnail):", result);

    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(500).json({
        message: "Failed to delete diet plan thumbnail from Cloudinary",
        result
      });
    }

    res.status(200).json({
      message: "Diet plan thumbnail deletion processed",
      result: result.result
    });
  } catch (error) {
    console.error("Error in deleteDietPlanThumbnail:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message
    });
  }
};

// Delete Diet Plan File (PDF or image)
export const deleteDietPlanFile = async (req, res) => {
  try {
    const { dietPlanId } = req.body;
    if (!dietPlanId) {
      return res.status(400).json({ message: "dietPlanId is required" });
    }

    const publicId = `vtone/DietPlan/documents/${dietPlanId}`;
    console.log(`Attempting to delete DietPlan file with public ID: ${publicId}`);

    // Try deleting as raw (for PDF), fallback to image if not found
    let result = await cloudinary.uploader.destroy(publicId, { resource_type: "raw" });

    if (result.result === "not found") {
      result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    }

    console.log("Cloudinary delete result (file):", result);

    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(500).json({
        message: "Failed to delete diet plan file from Cloudinary",
        result
      });
    }

    res.status(200).json({
      message: "Diet plan file deletion processed",
      result: result.result
    });
  } catch (error) {
    console.error("Error in deleteDietPlanFile:", error);
    res.status(500).json({
      message: "Cloudinary delete failed",
      error: error.message
    });
  }
};
