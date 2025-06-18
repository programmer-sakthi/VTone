import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const CLOUDINARY_DELETE_URL = `${process.env.BACKEND_URL}/api/cloudinary/deleteWorkoutPlanPicture`;

export const handleDeleteWorkoutPlan = async (
  workoutPlanId: string,
  workoutPlanPicture: string
): Promise<{ success: boolean; message: string }> => {
  try {
    // 1. First delete from Cloudinary if there's an image
    if (workoutPlanPicture) {
      try {
        const cloudinaryResponse = await axios.post(CLOUDINARY_DELETE_URL, { workoutPlanId });

        if (cloudinaryResponse.status !== 200) {
          return {
            success: false,
            message: `Failed to delete image: ${cloudinaryResponse.data.message || 'Unknown error'}`,
          };
        }
        // Optionally, you can check for result.result === "ok" or "not found" in cloudinaryResponse.data
        if (
          cloudinaryResponse.data?.result !== 'ok' &&
          cloudinaryResponse.data?.result !== 'not found'
        ) {
          return {
            success: false,
            message: `Failed to delete image: ${cloudinaryResponse.data.message || 'Unknown error'}`,
          };
        }
      } catch (cloudinaryError: any) {
        console.error('Error deleting from Cloudinary:', cloudinaryError);
        return {
          success: false,
          message:
            cloudinaryError?.response?.data?.message || 'Failed to delete image from Cloudinary.',
        };
      }
    }

    // 2. Delete from Firestore only if Cloudinary deletion succeeded or there was no image
    await deleteDoc(doc(db, 'WorkoutPlan', workoutPlanId));
    return { success: true, message: 'Workout plan deleted successfully.' };
  } catch (error: any) {
    console.error('Error deleting workout plan:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete workout plan.',
    };
  }
};
