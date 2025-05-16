import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL;
const SERVER_UPLOAD_THUMBNAIL_URL = `${BACKEND_URL}/api/cloudinary/uploadDietPlanThumbnail`;
const SERVER_UPLOAD_FILE_URL = `${BACKEND_URL}/api/cloudinary/uploadDietPlanFile`;

/**
 * Edits a diet plan in Firestore and overwrites the thumbnail and PDF in Cloudinary via the server.
 * @param dietPlanData - The updated diet plan data (must include dietPlanId).
 * @returns A promise resolving to a success or error message.
 */
export const editDietPlan = async (dietPlanData: {
  dietPlanId: string;
  dietPlanName: string;
  trainerId: string;
  dietPlanPicture: string; // Local image URI or existing Cloudinary URL
  dietFileUrl: string;     // Local file URI or existing Cloudinary URL
  lastEditor: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    // Create a copy of the diet plan data for Firestore update
    const firestoreData = { ...dietPlanData };
    
    // Handle thumbnail upload (if it's a local file)
    if (
      typeof dietPlanData.dietPlanPicture === 'string' &&
      dietPlanData.dietPlanPicture.startsWith('file://')
    ) {
      try {
        const thumbnailFormat = dietPlanData.dietPlanPicture.split('.').pop() || 'jpeg';
        const thumbnailFormData = new FormData();
        thumbnailFormData.append('file', {
          uri: dietPlanData.dietPlanPicture,
          type: `image/${thumbnailFormat}`,
          name: `${dietPlanData.dietPlanId}.${thumbnailFormat}`,
        } as any);
        thumbnailFormData.append('dietPlanId', dietPlanData.dietPlanId);
        
        console.log('Uploading thumbnail:', dietPlanData.dietPlanId);
        const thumbnailUploadResponse = await axios.post(
          SERVER_UPLOAD_THUMBNAIL_URL, 
          thumbnailFormData, 
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        
        if (thumbnailUploadResponse.status !== 200) {
          throw new Error(`Thumbnail upload failed: ${JSON.stringify(thumbnailUploadResponse.data)}`);
        }
        
        firestoreData.dietPlanPicture = thumbnailUploadResponse.data.url;
        console.log('Thumbnail uploaded successfully:', firestoreData.dietPlanPicture);
      } catch (thumbnailError: any) {
        console.error('Error uploading thumbnail:', thumbnailError);
        throw new Error(`Thumbnail upload error: ${thumbnailError.message}`);
      }
    }
    
    // Handle PDF/file upload (if it's a local file)
    if (
      typeof dietPlanData.dietFileUrl === 'string' &&
      dietPlanData.dietFileUrl.startsWith('file://')
    ) {
      try {
        const fileExtension = dietPlanData.dietFileUrl.split('.').pop()?.toLowerCase() || 'pdf';
        const fileType = fileExtension === 'pdf' 
          ? 'application/pdf' 
          : (fileExtension === 'png' ? 'image/png' : 'image/jpeg');
        
        const fileFormData = new FormData();
        fileFormData.append('file', {
          uri: dietPlanData.dietFileUrl,
          type: fileType,
          name: `${dietPlanData.dietPlanId}.${fileExtension}`,
        } as any);
        fileFormData.append('dietPlanId', dietPlanData.dietPlanId);
        
        console.log('Uploading file:', dietPlanData.dietPlanId);
        const fileUploadResponse = await axios.post(
          SERVER_UPLOAD_FILE_URL, 
          fileFormData, 
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        
        if (fileUploadResponse.status !== 200) {
          throw new Error(`File upload failed: ${JSON.stringify(fileUploadResponse.data)}`);
        }
        
        firestoreData.dietFileUrl = fileUploadResponse.data.url;
        console.log('File uploaded successfully:', firestoreData.dietFileUrl);
      } catch (fileError: any) {
        console.error('Error uploading file:', fileError);
        throw new Error(`File upload error: ${fileError.message}`);
      }
    }
    
    // Update the diet plan in Firestore using dietPlanId as document ID
    console.log('Updating Firestore with data:', {
      dietPlanId: firestoreData.dietPlanId,
      dietPlanPicture: firestoreData.dietPlanPicture,
      dietFileUrl: firestoreData.dietFileUrl
    });
    
    const dietPlanRef = doc(db, 'DietPlan', dietPlanData.dietPlanId);
    await updateDoc(dietPlanRef, {
      dietPlanName: firestoreData.dietPlanName,
      trainerId: firestoreData.trainerId,
      dietPlanPicture: firestoreData.dietPlanPicture,
      dietFileUrl: firestoreData.dietFileUrl,
      lastEditor: firestoreData.trainerId,
      updatedAt: new Date().toISOString()
    });
    
    return { success: true, message: 'Diet Plan updated successfully!' };
  } catch (error: any) {
    console.error('Error updating diet plan:', error);
    return { success: false, message: `Error updating diet plan: ${error.message}` };
  }
};