import { doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

/**
 * Adds a new diet plan to the Firestore 'DietPlan' collection.
 * Uploads both the diet plan thumbnail and PDF file to Cloudinary,
 * and stores the diet plan details in Firestore.
 * @param dietPlanData - The diet plan data to be added.
 * @returns A promise resolving to a success message or rejecting with an error message.
 */
export const addDietPlan = async (dietPlanData: {
  dietPlanName: string;
  trainerId: string;
  dietPlanPicture: string; // Local image URI for thumbnail
  dietFileUrl: string; // Local file URI for the diet document (PDF, etc.)
  lastEditor: string;
}): Promise<{ success: boolean; message: string }> => {
  try {
    // Common Cloudinary config
    const cloudinaryName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudinaryName}/image/upload`;
    const pdfUploadUrl = `https://api.cloudinary.com/v1_1/${cloudinaryName}/raw/upload`;

    // Step 1: Upload the diet plan thumbnail to Cloudinary
    const thumbnailFormData = new FormData();
    thumbnailFormData.append('file', {
      uri: dietPlanData.dietPlanPicture,
      type: 'image/jpeg', // Adjust based on the file type
      name: `${dietPlanData.trainerId}_${dietPlanData.dietPlanName}_thumbnail.jpeg`,
    } as any);
    thumbnailFormData.append('upload_preset', uploadPreset);
    thumbnailFormData.append('folder', `vtone/DietPlan/thumbnails`); // Store in DietPlan/thumbnails folder

    const thumbnailUploadResponse = await axios.post(cloudinaryUrl, thumbnailFormData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const cloudinaryThumbnailUrl = thumbnailUploadResponse.data.secure_url; // Get the Cloudinary URL for thumbnail

    // Step 2: Upload the diet PDF file to Cloudinary
    // Determine file type from extension
    const fileExtension = dietPlanData.dietFileUrl.split('.').pop()?.toLowerCase() || 'pdf';
    const fileType = fileExtension === 'pdf' ? 'application/pdf' : 
                    (fileExtension === 'png' ? 'image/png' : 'image/jpeg');
    
    const pdfFormData = new FormData();
    pdfFormData.append('file', {
      uri: dietPlanData.dietFileUrl,
      type: fileType,
      name: `${dietPlanData.trainerId}_${dietPlanData.dietPlanName}.${fileExtension}`,
    } as any);
    pdfFormData.append('upload_preset', uploadPreset);
    pdfFormData.append('folder', `vtone/DietPlan/documents`); // Store in DietPlan/documents folder
    
    // Use different endpoint based on file type
    const fileUploadUrl = fileExtension === 'pdf' ? pdfUploadUrl : cloudinaryUrl;
    
    const pdfUploadResponse = await axios.post(fileUploadUrl, pdfFormData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const cloudinaryPdfUrl = pdfUploadResponse.data.secure_url; // Get the Cloudinary URL for PDF

    // Step 3: Save the diet plan details in Firestore
    const dietPlanRef = doc(db, 'DietPlan', `${dietPlanData.trainerId}_${dietPlanData.dietPlanName}`);
    const dietPlanDataWithUrls = {
      ...dietPlanData,
      dietPlanPicture: cloudinaryThumbnailUrl, // Replace local URI with Cloudinary URL for thumbnail
      dietFileUrl: cloudinaryPdfUrl, // Replace local URI with Cloudinary URL for PDF
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(dietPlanRef, dietPlanDataWithUrls); // Save diet plan data to Firestore

    return { success: true, message: 'Diet Plan added successfully!' };
  } catch (error: any) {
    console.error('Error adding diet plan:', error);
    return { success: false, message: 'Error adding diet plan: ' + error.message };
  }
};