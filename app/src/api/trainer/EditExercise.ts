import { doc, setDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPDATE_URL = `${BACKEND_URL}/api/cloudinary/uploadExercisePicture`;

/**
 * Adds a new workout to the Firestore 'Workouts' collection.
 * Uploads the workout image to your server (which uploads to Cloudinary) and stores the workout details in Firestore.
 * @param workoutData - The workout data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */

export const HandleUpdateExercise = async (exercise: {
  workoutName: string;
  description: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}): Promise<{ success: boolean; message: string }> => {
  try {
    const workoutRef = doc(db, 'Workouts', exercise.workoutName);
    await setDoc(workoutRef, {
      ...exercise,
    });
    return { success: true, message: 'Exercise updated successfully' };
  } catch (err: any) {
    console.error('Error:', err);
    return { success: false, message: `Error: ${err.message}` };
  }
};
