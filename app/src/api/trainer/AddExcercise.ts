import { doc, setDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";
import axios from "axios";

interface WorkoutData {
  workoutName: string;
  description: string;
  targetMuscles: string[];
  workoutPicture: string; // Local image URI
}

/**
 * Adds a new workout to the Firestore 'Workout' collection.
 * Uploads the workout image to Cloudinary and stores the workout details in Firestore.
 * @param workoutData - The workout data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
const handleAddExercise = async (workoutData: WorkoutData): Promise<{ success: boolean; message: string }> => {
  try {
    // Step 1: Upload the image to Cloudinary
    const cloudinaryName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudinaryName}/image/upload`;

    const formData = new FormData();
    formData.append("file", {
      uri: workoutData.workoutPicture,
      type: "image/jpeg", // Adjust based on the file type
      name: `${workoutData.workoutName}.jpeg`, // Use workoutName as the file name
    } as any);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "vtone/workout"); // Store in vtone/workout folder

    const uploadResponse = await axios.post(cloudinaryUrl, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const cloudinaryImageUrl = uploadResponse.data.secure_url; // Get the Cloudinary URL

    // Step 2: Save the workout details in Firestore
    const workoutRef = doc(db, "Workouts", workoutData.workoutName); // Use workoutName as document ID
    const workoutDataWithCloudUrl = {
      ...workoutData,
      workoutPicture: cloudinaryImageUrl, // Replace local URI with Cloudinary URL
    };

    await setDoc(workoutRef, workoutDataWithCloudUrl); // Save workout data to Firestore

    console.log("Workout added successfully");
    return { success: true, message: "Workout added successfully" }; // Return success message
  } catch (error: any) {
    console.error("Error adding workout:", error);
    return { success: false, message: "Error adding workout: " + error.message }; // Return error message
  }
};

export { handleAddExercise };