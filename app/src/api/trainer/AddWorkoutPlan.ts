import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadWorkoutPlanPicture`;

/**
 * Adds a workout plan in the Firestore 'WorkoutPlan' collection.
 * Uploads the workout plan picture to Cloudinary via the server and stores the workout plan details in Firestore.
 * The workoutPlanId is used as the Firestore document ID and as the Cloudinary image name.
 * @param workoutPlanData - The workout plan data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
export const addWorkoutPlan = async (workoutPlanData: {
  workoutPlanId: string;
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
      // Extract file format from URI (e.g., jpg, png)
      const fileFormat = workoutPlanPictureUrl.split('.').pop() || 'jpeg';

      // Create a FormData object to send to the server
      const formData = new FormData();
      formData.append('file', {
        uri: workoutPlanPictureUrl,
        type: `image/${fileFormat}`,
        name: `${workoutPlanData.workoutPlanId}.${fileFormat}`,
      } as any);
      formData.append('workoutPlanId', workoutPlanData.workoutPlanId);

      // Send the image to your server endpoint
      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Get the uploaded image URL from your server's response
      workoutPlanPictureUrl = response.data.url;
    }

    // Step 2: Save the workout plan details in Firestore using workoutPlanId as document ID
    const workoutPlanRef = doc(db, 'WorkoutPlan', workoutPlanData.workoutPlanId);
    const workoutPlanDataWithCloudUrl = {
      ...workoutPlanData,
      workoutPlanPicture: workoutPlanPictureUrl, // Replace local URI with Cloudinary URL
      lastEditor: workoutPlanData.trainerId, // Add last editor field
    };

    await setDoc(workoutPlanRef, workoutPlanDataWithCloudUrl); // Save workout plan data in Firestore

    return { success: true, message: 'Workout Plan added successfully!' };
  } catch (error: any) {
    console.error('Error adding workout plan:', error);
    return { success: false, message: 'Error adding workout plan: ' + error.message };
  }
};