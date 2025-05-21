import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

interface WorkoutData {
  workoutName: string;
  description: string;
  targetMuscles: string[];
  workoutPicture: string; // Local image URI or existing URL
  workoutVideo: string; // Local image URI or existing URL
}

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadExercisePicture`;

/**
 * Adds a new workout to the Firestore 'Workouts' collection.
 * Uploads the workout image to your server (which uploads to Cloudinary) and stores the workout details in Firestore.
 * @param workoutData - The workout data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
const handleAddExercise = async (
  workoutData: WorkoutData
): Promise<{ success: boolean; message: string }> => {
  try {
    let workoutPictureUrl = workoutData.workoutPicture;
    console.log(SERVER_UPLOAD_URL);

    // Step 1: Upload the image to your server if it's a local file
    if (workoutPictureUrl && workoutPictureUrl.startsWith('file://')) {
      const fileFormat = workoutPictureUrl.split('.').pop() || 'jpeg';
      const formData = new FormData();
      formData.append('file', {
        uri: workoutPictureUrl,
        type: `image/${fileFormat}`,
        name: `${workoutData.workoutName}.${fileFormat}`,
      } as any);
      formData.append('workoutName', workoutData.workoutName);

      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      workoutPictureUrl = response.data.url;
    }

    // Step 2: Save the workout details in Firestore
    const workoutRef = doc(db, 'Workouts', workoutData.workoutName); // Use workoutName as document ID
    const workoutDataWithCloudUrl = {
      ...workoutData,
      workoutPicture: workoutPictureUrl, // Replace local URI with uploaded URL
    };

    await setDoc(workoutRef, workoutDataWithCloudUrl);

    console.log('Workout added successfully');
    return { success: true, message: 'Workout added successfully' };
  } catch (error: any) {
    console.error('Error adding workout:', error);
    return { success: false, message: 'Error adding workout: ' + error.message };
  }
};

export { handleAddExercise };
