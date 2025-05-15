import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const CLOUDINARY_DELETE_IMAGE_URL = `${process.env.BACKEND_URL}/api/cloudinary/deleteDietPlanThumbnail`;
const CLOUDINARY_DELETE_FILE_URL = `${process.env.BACKEND_URL}/api/cloudinary/deleteDietPlanFile`;

export const handleDeleteDietPlan = async (
  dietPlanId: string,
  dietPlanPicture: string,
  dietFileUrl: string
): Promise<{ success: boolean; message: string }> => {
  try {
    // 1. Delete image from Cloudinary if exists
    if (dietPlanPicture) {
      try {
        const imageRes = await axios.post(CLOUDINARY_DELETE_IMAGE_URL, { dietPlanId });
        if (imageRes.status !== 200) {
          return { success: false, message: imageRes.data?.message || 'Failed to delete image.' };
        }
        if (
          imageRes.data?.result !== "ok" &&
          imageRes.data?.result !== "not found"
        ) {
          return { success: false, message: imageRes.data?.message || 'Failed to delete image.' };
        }
      } catch (err: any) {
        return { success: false, message: err?.response?.data?.message || 'Failed to delete image from Cloudinary.' };
      }
    }

    // 2. Delete PDF/file from Cloudinary if exists
    if (dietFileUrl) {
      try {
        const fileRes = await axios.post(CLOUDINARY_DELETE_FILE_URL, { dietPlanId });
        if (fileRes.status !== 200) {
          return { success: false, message: fileRes.data?.message || 'Failed to delete file.' };
        }
        if (
          fileRes.data?.result !== "ok" &&
          fileRes.data?.result !== "not found"
        ) {
          return { success: false, message: fileRes.data?.message || 'Failed to delete file.' };
        }
      } catch (err: any) {
        return { success: false, message: err?.response?.data?.message || 'Failed to delete file from Cloudinary.' };
      }
    }

    // 3. Delete from Firestore
    await deleteDoc(doc(db, 'DietPlan', dietPlanId));
    return { success: true, message: 'Diet plan deleted successfully.' };
  } catch (error: any) {
    return { success: false, message: error.message || 'Failed to delete diet plan.' };
  }
};