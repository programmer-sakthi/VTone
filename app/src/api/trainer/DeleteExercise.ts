import { doc, deleteDoc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_DELETE_URL = `${BACKEND_URL}/api/cloudinary/deleteExercisePicture`;

/**
 * Deletes an exercise's image from Cloudinary and its document from Firestore.
 * Only deletes if the exercise has a picture; otherwise, throws an error.
 * @param workoutName - The name of the exercise (used as doc ID and Cloudinary public_id)
 * @returns Promise<void>
 */
export const handleDeleteExercise = async (workoutName: string): Promise<void> => {
  // 1. Get the exercise document from Firestore
  const exerciseRef = doc(db, 'Workouts', workoutName);
  const exerciseSnap = await getDoc(exerciseRef);

  if (!exerciseSnap.exists()) {
    throw new Error('Exercise not found in Firestore.');
  }

  const exerciseData = exerciseSnap.data();
  const workoutPicture = exerciseData?.workoutPicture;

  if (!workoutPicture) {
    throw new Error('No exercise picture found to delete.');
  }

  // 2. Delete image from Cloudinary
  try {
    const response = await axios.post(SERVER_DELETE_URL, { workoutName });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Cloudinary deletion failed');
    }
  } catch (error: any) {
    throw new Error(
      'Failed to delete image from Cloudinary: ' + (error.response?.data?.message || error.message)
    );
  }

  // 3. Delete Firestore document
  await deleteDoc(exerciseRef);
};
