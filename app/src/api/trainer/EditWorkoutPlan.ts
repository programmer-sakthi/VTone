import { doc, updateDoc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadWorkoutPlanPicture`;
const SERVER_DELETE_URL = `${BACKEND_URL}/api/cloudinary/deleteWorkoutPlanPicture`;

/**
 * Edits a workout plan in Firestore and manages the workout plan picture in Cloudinary via the server.
 * If the workout plan name changes, deletes the old picture and stores the new one with the new name.
 * If the name is unchanged, overwrites the existing picture.
 * @param workoutPlanData - The updated workout plan data.
 * @param oldWorkoutPlanName - The previous workout plan name.
 * @returns A promise resolving to a success or error message.
 */
export const editWorkoutPlan = async (
  workoutPlanData: {
    workoutPlanName: string;
    trainerId: string;
    workoutPlanPicture: string; // Local image URI or existing Cloudinary URL
    exercises: { exerciseRef: string; sets: number; reps: number }[];
    workoutPlanTime: string;
    date: string;
  },
  oldWorkoutPlanName: string
): Promise<{ success: boolean; message: string }> => {
  try {
    let workoutPlanPictureUrl = workoutPlanData.workoutPlanPicture;

    const oldPublicId = `vtone/workoutPlans/${workoutPlanData.trainerId}_${oldWorkoutPlanName}`;
    const newPublicId = `vtone/workoutPlans/${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}`;

    // If the picture is a local file, upload to Cloudinary
    if (workoutPlanPictureUrl.startsWith('file://')) {
      const formData = new FormData();
      formData.append('workoutPlanPicture', {
        uri: workoutPlanPictureUrl,
        type: 'image/jpeg', // Adjust if needed
        name: `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}.jpeg`,
      } as any);
      formData.append('trainerId', workoutPlanData.trainerId);
      formData.append('workoutPlanName', workoutPlanData.workoutPlanName);

      // If name changed, delete old image first
      if (oldWorkoutPlanName !== workoutPlanData.workoutPlanName) {
        await axios.post(SERVER_DELETE_URL, {
          publicId: oldPublicId,
        });
      }

      // Upload new image (with new name or overwrite if name not changed)
      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      workoutPlanPictureUrl = response.data.url;
    }

    const oldDocId = `${workoutPlanData.trainerId}_${oldWorkoutPlanName}`;
    const newDocId = `${workoutPlanData.trainerId}_${workoutPlanData.workoutPlanName}`;

    // If the name has changed, copy to new doc and delete old doc
    if (oldWorkoutPlanName !== workoutPlanData.workoutPlanName) {
      const oldDocRef = doc(db, 'WorkoutPlan', oldDocId);
      const newDocRef = doc(db, 'WorkoutPlan', newDocId);

      // Get old doc data (optional, for safety)
      const oldDocSnap = await getDoc(oldDocRef);
      if (!oldDocSnap.exists()) {
        return { success: false, message: 'Old workout plan not found.' };
      }

      // Write new doc with updated data
      await setDoc(newDocRef, {
        ...workoutPlanData,
        workoutPlanPicture: workoutPlanPictureUrl,
        lastEditor: workoutPlanData.trainerId,
      });

      // Delete old doc
      await deleteDoc(oldDocRef);
    } else {
      // If name not changed, just update the existing doc
      const workoutPlanRef = doc(db, 'WorkoutPlan', oldDocId);
      await updateDoc(workoutPlanRef, {
        ...workoutPlanData,
        workoutPlanPicture: workoutPlanPictureUrl,
        lastEditor: workoutPlanData.trainerId,
      });
    }

    return { success: true, message: 'Workout Plan updated successfully!' };
  } catch (error: any) {
    console.error('Error updating workout plan:', error);
    return { success: false, message: 'Error updating workout plan: ' + error.message };
  }
};