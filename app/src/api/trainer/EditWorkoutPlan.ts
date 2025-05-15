import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadWorkoutPlanPicture`;

/**
 * Edits a workout plan in Firestore and overwrites the workout plan picture in Cloudinary via the server.
 * The workoutPlanId is used as the Firestore document ID and as the Cloudinary image name.
 * @param workoutPlanData - The updated workout plan data (must include workoutPlanId).
 * @returns A promise resolving to a success or error message.
 */
export const editWorkoutPlan = async (
  workoutPlanData: {
    workoutPlanId: string;
    workoutPlanName: string;
    trainerId: string;
    workoutPlanPicture: string; // Local image URI or existing Cloudinary URL
    exercises: { exerciseRef: string; sets: number; reps: number }[];
    workoutPlanTime: string;
    date: string;
  }
): Promise<{ success: boolean; message: string }> => {
  try {
    let workoutPlanPictureUrl = workoutPlanData.workoutPlanPicture;

    // If the picture is a local file, upload to Cloudinary using workoutPlanId
    if (workoutPlanPictureUrl.startsWith('file://')) {
      const fileFormat = workoutPlanPictureUrl.split('.').pop() || 'jpeg';
      const formData = new FormData();
      formData.append('file', {
        uri: workoutPlanPictureUrl,
        type: `image/${fileFormat}`,
        name: `${workoutPlanData.workoutPlanId}.${fileFormat}`,
      } as any);
      formData.append('workoutPlanId', workoutPlanData.workoutPlanId);

      // Upload new image (overwrites if exists)
      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      workoutPlanPictureUrl = response.data.url;
    }

    // Update the workout plan in Firestore using workoutPlanId as document ID
    const workoutPlanRef = doc(db, 'WorkoutPlan', workoutPlanData.workoutPlanId);
    await updateDoc(workoutPlanRef, {
      ...workoutPlanData,
      workoutPlanPicture: workoutPlanPictureUrl,
      lastEditor: workoutPlanData.trainerId,
    });

    return { success: true, message: 'Workout Plan updated successfully!' };
  } catch (error: any) {
    console.error('Error updating workout plan:', error);
    return { success: false, message: 'Error updating workout plan: ' + error.message };
  }
};