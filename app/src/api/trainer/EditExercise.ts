import { doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";
import axios from "axios";

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPDATE_URL = `${BACKEND_URL}/api/cloudinary/uploadExercisePicture`;

/**
 * Adds a new workout to the Firestore 'Workouts' collection.
 * Uploads the workout image to your server (which uploads to Cloudinary) and stores the workout details in Firestore.
 * @param workoutData - The workout data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */

export const HandleUpdateExercise = async (exercise: any) => {
  let workoutPictureUrl = exercise.workoutPicture;

  // Upload to Cloudinary if local file
  if (workoutPictureUrl.startsWith('file://')) {
    const fileFormat = workoutPictureUrl.split('.').pop() || 'jpeg';
    const formData = new FormData();
    formData.append('file', {
      uri: workoutPictureUrl,
      type: `image/${fileFormat}`,
      name: `${exercise.workoutName}.${fileFormat}`,
    } as any);
    formData.append('workoutName', exercise.workoutName);

    console.log("Uploading to Cloudinary:", SERVER_UPDATE_URL, formData);
    const response = await axios.post(SERVER_UPDATE_URL, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    console.log("Cloudinary upload response:", response.data);

    workoutPictureUrl = response.data.url;
  }

  // Update Firestore using workoutName as doc ID
  const exerciseRef = doc(db, 'Workouts', exercise.workoutName);
  await updateDoc(exerciseRef, {
    workoutName: exercise.workoutName,
    description: exercise.description,
    targetMuscles: exercise.targetMuscles,
    workoutPicture: workoutPictureUrl,
  });

  return workoutPictureUrl;
};
