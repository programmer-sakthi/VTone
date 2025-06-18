import axios from 'axios';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

// Update with your actual backend server IP and port
const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadWorkoutPlanPicture`;

export const addWorkoutPlan = async (workoutPlanData: {
  workoutPlanId: string;
  workoutPlanName: string;
  trainerId: string;
  workoutPlanPicture: string;
  exercises: { workoutName: string }[];
  workoutPlanTime: string;
  date: string;
}): Promise<{ success: boolean; message: string; workoutPlan?: any }> => {
  try {
    let workoutPlanPictureUrl = workoutPlanData.workoutPlanPicture;

    // Step 1: Check if the workoutPlanPicture is a local URI or an existing Cloudinary URL
    console.log('url' + BACKEND_URL);
    if (workoutPlanPictureUrl.startsWith('file://')) {
      try {
        console.log('Starting image upload to server:', {
          serverUrl: SERVER_UPLOAD_URL,
          imageUri: workoutPlanPictureUrl.substring(0, 50) + '...', // Log only part of the URI for brevity
        });

        // Test server connectivity before attempting upload
        try {
          await axios.get(BACKEND_URL, { timeout: 5000 });
        } catch (connectError: any) {
          console.error('Server connectivity test failed:', {
            error: connectError.message,
            serverUrl: BACKEND_URL,
          });
          throw new Error(
            `Server not accessible at ${BACKEND_URL}. Please check if the server is running.`
          );
        }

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

        console.log('Sending image upload request...');

        // Send the image to your server endpoint
        const response = await axios.post(SERVER_UPLOAD_URL, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
          },
          timeout: 30000, // 30 second timeout
          validateStatus: (status) => status >= 200 && status < 300,
        });

        console.log('Image upload successful:', {
          status: response.status,
          data: response.data,
        });

        // Get the uploaded image URL from your server's response
        workoutPlanPictureUrl = response.data.url;
      } catch (uploadError: any) {
        console.error('Image upload error details:', {
          message: uploadError.message,
          response: uploadError.response?.data,
          status: uploadError.response?.status,
          code: uploadError.code,
          serverUrl: SERVER_UPLOAD_URL,
        });

        if (axios.isAxiosError(uploadError)) {
          if (uploadError.code === 'ECONNABORTED') {
            throw new Error('Image upload timed out. Please try again.');
          }
          if (!uploadError.response) {
            throw new Error(
              `Server connection failed. Please check if the server (${BACKEND_URL}) is running and accessible.`
            );
          }
          throw new Error(
            `Image upload failed: ${uploadError.response?.data?.message || uploadError.message}`
          );
        }
        throw uploadError;
      }
    }

    console.log('Saving workout plan to Firestore...');

    // Step 2: Save the workout plan details in Firestore using workoutPlanId as document ID
    const workoutPlanRef = doc(db, 'WorkoutPlan', workoutPlanData.workoutPlanId);
    const workoutPlanDataWithCloudUrl = {
      ...workoutPlanData,
      workoutPlanPicture: workoutPlanPictureUrl,
      lastEditor: workoutPlanData.trainerId,
    };

    await setDoc(workoutPlanRef, workoutPlanDataWithCloudUrl);

    console.log('Workout plan saved successfully');

    return {
      success: true,
      message: 'Workout Plan added successfully!',
      workoutPlan: workoutPlanDataWithCloudUrl,
    };
  } catch (error: any) {
    console.error('Error adding workout plan:', {
      error: error.message,
      stack: error.stack,
      serverUrl: SERVER_UPLOAD_URL,
    });
    return {
      success: false,
      message: error.message || 'Error adding workout plan. Please try again.',
    };
  }
};
