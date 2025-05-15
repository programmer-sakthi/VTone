import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL; 
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadWorkoutPlanPicture`;

/**
 * Adds or updates a workout plan in the Firestore 'WorkoutPlan' collection.
 * Uploads the workout plan picture to Cloudinary via the server and stores the workout plan details in Firestore.
 * If a photo already exists, it will be renamed.
 * @param workoutPlanData - The workout plan data to be added or updated.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
export const addWorkoutPlan = async (workoutPlanData: {
  workoutPlanName: string;
  trainerId: string;
  workoutPlanPicture: string; // Local image URI or existing Cloudinary URL
  exercises: { exerciseRef: string; sets: number; reps: number }[];
  workoutPlanTime: string;
  date: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    let workoutPlanPictureUrl = workoutPlanData.workoutPlanPicture;

    // Step 1: Check if the workoutPlanPicture is a local URI or an existing Cloudinary URL
    if (workoutPlanPictureUrl.startsWith('file://')) {
      // Create a FormData object to send to the server
      const formData = new FormData();
      formData.append('workoutPlanPicture', {
        uri: workoutPlanPictureUrl,
        type: 'image/jpeg', // Adjust based on the file type
        name: `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}.jpeg`,
      } as any);
      formData.append('trainerId', workoutPlanData.trainerId);
      formData.append('workoutPlanName', workoutPlanData.workoutPlanName);

      // Send the image to your server endpoint
      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Get the uploaded image URL from your server's response
      workoutPlanPictureUrl = response.data.url;
    }

    // Step 2: Save or update the workout plan details in Firestore
    const workoutPlanRef = doc(db, 'WorkoutPlan', `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}`); // Use workoutPlanName as document ID
    const workoutPlanDataWithCloudUrl = {
      ...workoutPlanData,
      workoutPlanPicture: workoutPlanPictureUrl, // Replace local URI with Cloudinary URL
      lastEditor: workoutPlanData.trainerId, // Add last editor field
    };

    await setDoc(workoutPlanRef, workoutPlanDataWithCloudUrl); // Save or update workout plan data in Firestore

    return { success: true, message: 'Workout Plan added or updated successfully!' };
  } catch (error: any) {
    console.error('Error adding or updating workout plan:', error);
    return { success: false, message: 'Error adding or updating workout plan: ' + error.message };
  }
};