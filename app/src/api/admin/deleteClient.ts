import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1746973389/11539820_o9fxo4.png';
const API_URL = `${process.env.BACKEND_URL}/api`;

export const handleDeleteClient = async (clientId: string, profileImage?: string) => {
  try {
    // Check if we need to delete from Cloudinary
    if (profileImage && profileImage !== DEFAULT_PROFILE_IMAGE) {
      try {
        console.log('Attempting to delete profile picture for client:', clientId);
        const endpoint = `${API_URL}/cloudinary/deleteProfilePicture`;
        console.log('API URL:', endpoint);
        
        const response = await axios.post(endpoint, {
          userId: clientId,
        });

        console.log('Cloudinary delete response:', response.data);

        // Check if Cloudinary deletion was successful
        if (!response.data.success && response.data.result !== 'not found') {
          throw new Error('Failed to delete profile picture from Cloudinary');
        }
      } catch (error: any) {
        console.error('Error deleting profile picture:', {
          data: error.response?.data,
          message: error.message,
          status: error.response?.status,
          url: error.config?.url
        });
        throw new Error('Failed to delete profile picture. Please try again.');
      }
    } else {
      console.log('Skipping Cloudinary deletion - using default image or no image');
    }

    // Only proceed with document deletion if Cloudinary deletion was successful or not needed
    const clientRef = doc(db, 'Clients', clientId);
    await deleteDoc(clientRef);

    return { 
      success: true, 
      message: 'Client deleted successfully'
    };
  } catch (error: any) {
    console.error('Error in handleDeleteClient:', error);
    return { 
      success: false, 
      message: error.message || 'Failed to delete client'
    };
  }
}; 