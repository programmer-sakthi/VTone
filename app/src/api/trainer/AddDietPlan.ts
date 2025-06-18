import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_THUMBNAIL_URL = `${BACKEND_URL}/api/cloudinary/uploadDietPlanThumbnail`;
const SERVER_UPLOAD_FILE_URL = `${BACKEND_URL}/api/cloudinary/uploadDietPlanFile`;

/**
 * Adds a new diet plan to the Firestore 'DietPlan' collection.
 * Uploads both the diet plan thumbnail and PDF file to your server (which uploads to Cloudinary),
 * and stores the diet plan details in Firestore.
 * @param dietPlanData - The diet plan data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
export const addDietPlan = async (dietPlanData: {
  dietPlanId: string;
  dietPlanName: string;
  trainerId: string;
  dietPlanPicture: string; // Local image URI for thumbnail
  dietFileUrl: string; // Local file URI for the diet document (PDF, etc.)
  lastEditor: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    // Step 1: Upload the diet plan thumbnail to your server
    const thumbnailFormat = dietPlanData.dietPlanPicture.split('.').pop() || 'jpeg';
    const thumbnailFormData = new FormData();
    thumbnailFormData.append('file', {
      uri: dietPlanData.dietPlanPicture,
      type: `image/${thumbnailFormat}`,
      name: `${dietPlanData.dietPlanId}.${thumbnailFormat}`,
    } as any);
    thumbnailFormData.append('dietPlanId', dietPlanData.dietPlanId);

    const thumbnailUploadResponse = await axios.post(
      SERVER_UPLOAD_THUMBNAIL_URL,
      thumbnailFormData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );

    const cloudinaryThumbnailUrl = thumbnailUploadResponse.data.url;

    // Step 2: Upload the diet PDF file to your server
    const fileExtension = dietPlanData.dietFileUrl.split('.').pop()?.toLowerCase() || 'pdf';
    const fileType =
      fileExtension === 'pdf'
        ? 'application/pdf'
        : fileExtension === 'png'
          ? 'image/png'
          : 'image/jpeg';

    const fileFormData = new FormData();
    fileFormData.append('file', {
      uri: dietPlanData.dietFileUrl,
      type: fileType,
      name: `${dietPlanData.dietPlanId}.${fileExtension}`,
    } as any);
    fileFormData.append('dietPlanId', dietPlanData.dietPlanId);

    const fileUploadResponse = await axios.post(SERVER_UPLOAD_FILE_URL, fileFormData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const cloudinaryFileUrl = fileUploadResponse.data.url;

    // Step 3: Save the diet plan details in Firestore
    const dietPlanRef = doc(db, 'DietPlan', dietPlanData.dietPlanId);
    const dietPlanDataWithUrls = {
      ...dietPlanData,
      dietPlanPicture: cloudinaryThumbnailUrl,
      dietFileUrl: cloudinaryFileUrl,
    };

    await setDoc(dietPlanRef, dietPlanDataWithUrls);

    return { success: true, message: 'Diet Plan added successfully!' };
  } catch (error: any) {
    console.error('Error adding diet plan:', error);
    return { success: false, message: 'Error adding diet plan: ' + error.message };
  }
};
