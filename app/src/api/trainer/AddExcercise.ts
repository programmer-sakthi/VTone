import axios from 'axios';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';


interface WorkoutData {
  workoutName: string;
  description: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  workoutPicture: string; // Local image URI or existing URL
  workoutVideo: string; // Local image URI or existing URL
  exerciseType: 'reps' | 'repsAndWeight' | 'time'; // New field for exercise type
  units: string[]; // Array of units based on exercise type
}



const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadExercisePicture`;
const SERVER_VIDEO_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadExerciseVideo`;

async function uploadAsset(
  uri: string,
  fieldName: 'file',
  endpoint: string,
  bodyFields: Record<string, string>
): Promise<string> {
  const ext = uri.split('.').pop()!;
  const form = new FormData();
  form.append(fieldName, {
    uri,
    type: uri.startsWith('file://')
      ? endpoint.includes('Video')
        ? `video/${ext}`
        : `image/${ext}`
      : '',
    name: `${bodyFields.workoutId}.${ext}`,
  } as any);

  // append metadata fields (e.g. workoutId or workoutName)
  Object.entries(bodyFields).forEach(([k, v]) => form.append(k, v));

  const resp = await axios.post(endpoint, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return resp.data.url;
}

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
    // derive a consistent ID
    console.log(BACKEND_URL)
    const workoutId = workoutData.workoutName;

    // 1️⃣ picture
    let workoutPictureUrl = workoutData.workoutPicture;
    if (workoutPictureUrl.startsWith('file://')) {
      workoutPictureUrl = await uploadAsset(
        workoutPictureUrl,
        'file',
        SERVER_UPLOAD_URL,
        { workoutName: workoutId } // controller expects workoutName
      );
    }

    // 2️⃣ video
    let workoutVideoUrl = workoutData.workoutVideo;
    if (workoutVideoUrl.startsWith('file://')) {
      workoutVideoUrl = await uploadAsset(
        workoutVideoUrl,
        'file',
        SERVER_VIDEO_UPLOAD_URL,
        { workoutId } // controller expects workoutId
      );
    }

    // 3️⃣ persist to Firestore
    const workoutRef = doc(db, 'Workouts', workoutId);
    await setDoc(workoutRef, {
      ...workoutData,
      workoutPicture: workoutPictureUrl,
      workoutVideo: workoutVideoUrl,
    });

    return { success: true, message: 'Workout added successfully' };
  } catch (err: any) {
    console.error('Error:', err);
    return { success: false, message: `Error: ${err.message}` };
  }
};

export { handleAddExercise };

