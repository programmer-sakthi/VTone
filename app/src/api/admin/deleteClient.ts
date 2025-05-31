import { deleteDoc, doc, collection, getDocs, query } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1746973389/11539820_o9fxo4.png';
const API_URL = `${process.env.BACKEND_URL}/api`;

// Helper function to delete a collection
async function deleteCollection(collectionRef: any) {
  const snapshot = await getDocs(query(collectionRef));
  const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
  await Promise.all(deletePromises);
}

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

    // Delete all sub-collections first
    const clientRef = doc(db, 'Clients', clientId);
    
    // List of sub-collections to delete
    const subCollections = [
      'Meals',
      'weightProgress',
      'workoutLogs',
      // Add any other sub-collections here
    ];

    // Delete each sub-collection
    for (const subCollectionName of subCollections) {
      const subCollectionRef = collection(clientRef, subCollectionName);
      await deleteCollection(subCollectionRef);
      console.log(`Deleted sub-collection: ${subCollectionName}`);
    }

    // Finally delete the main client document
    await deleteDoc(clientRef);

    return { 
      success: true, 
      message: 'Client and all associated data deleted successfully'
    };
  } catch (error: any) {
    console.error('Error in handleDeleteClient:', error);
    return { 
      success: false, 
      message: error.message || 'Failed to delete client'
    };
  }
}; 