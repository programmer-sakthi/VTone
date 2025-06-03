import { deleteDoc, doc, collection, getDocs, query } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';
import { getAuth, signInWithEmailAndPassword, deleteUser } from 'firebase/auth';

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg';
const API_URL = `${process.env.BACKEND_URL}/api`;

// Helper function to delete a collection
async function deleteCollection(collectionRef: any) {
  const snapshot = await getDocs(query(collectionRef));
  const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
  await Promise.all(deletePromises);
}

export const handleDeleteClient = async (clientId: string, profileImage?: string, email?: string, password?: string) => {
  try {
    // Delete profile picture from Cloudinary if needed
    if (profileImage && profileImage !== DEFAULT_PROFILE_IMAGE) {
      try {
        const endpoint = `${API_URL}/cloudinary/deleteProfilePicture`;
        await axios.post(endpoint, { userId: clientId });
      } catch (error: any) {
        console.error('Error deleting profile picture:', error);
        throw new Error('Failed to delete profile picture. Please try again.');
      }
    }

    // Delete all sub-collections first
    const clientRef = doc(db, 'Clients', clientId);
    const subCollections = [
      'Meals',
      'weightProgress',
      'workoutLogs',
      // Add any other sub-collections here
    ];
    for (const subCollectionName of subCollections) {
      const subCollectionRef = collection(clientRef, subCollectionName);
      await deleteCollection(subCollectionRef);
    }

    // Delete the main client document
    await deleteDoc(clientRef);

    // Delete user from Firebase Authentication (must sign in as the user)
    if (email && password) {
      try {
        const auth = getAuth();
        // Sign in as the client
        await signInWithEmailAndPassword(auth, email, password);
        if (auth.currentUser) {
          await deleteUser(auth.currentUser);
        }
                await signInWithEmailAndPassword(auth, process.env.adminEmail, process.env.admin_password);

      } catch (authError: any) {
        console.error('Error deleting user from authentication:', authError);
        // Don't throw here, just log, as doc and data are already deleted
      }
    }

    return {
      success: true,
      message: 'Client, authentication, and all associated data deleted successfully'
    };
  } catch (error: any) {
    console.error('Error in handleDeleteClient:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete client'
    };
  }
};