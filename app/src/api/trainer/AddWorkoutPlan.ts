import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

/**
 * Adds a new workout plan to the Firestore 'WorkoutPlan' collection.
 * Uploads the workout plan picture to Cloudinary and stores the workout plan details in Firestore.
 * @param workoutPlanData - The workout plan data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
export const addWorkoutPlan = async (workoutPlanData: {
  workoutPlanName: string;
  trainerId: string;
  workoutPlanPicture: string; // Local image URI
  exercises: { exerciseRef: string; sets: number; reps: number }[];
  workoutPlanTime: string;
  date: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    // Step 1: Upload the workout plan picture to Cloudinary
    const cloudinaryName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudinaryName}/image/upload`;

    const formData = new FormData();
    formData.append('file', {
      uri: workoutPlanData.workoutPlanPicture,
      type: 'image/jpeg', // Adjust based on the file type
      name: `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}.jpeg`,
    } as any);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', `vtone/workoutplan`); // Store in vtone/workoutplan folder

    const uploadResponse = await axios.post(cloudinaryUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const cloudinaryImageUrl = uploadResponse.data.secure_url; // Get the Cloudinary URL

    // Step 2: Save the workout plan details in Firestore
    const workoutPlanRef = doc(db, 'WorkoutPlan', `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}`); // Use workoutPlanName as document ID
    const workoutPlanDataWithCloudUrl = {
      ...workoutPlanData,
      workoutPlanPicture: cloudinaryImageUrl, // Replace local URI with Cloudinary URL
      lastEditor: workoutPlanData.trainerId, // Add last editor field
    };

    await setDoc(workoutPlanRef, workoutPlanDataWithCloudUrl); // Save workout plan data to Firestore

    return { success: true, message: 'Workout Plan added successfully!' };
  } catch (error: any) {
    console.error('Error adding workout plan:', error);
    return { success: false, message: 'Error adding workout plan: ' + error.message };
  }
};